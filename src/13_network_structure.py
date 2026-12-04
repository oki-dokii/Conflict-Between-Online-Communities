"""Basic network structure for the presentation: degrees, paths, clustering,
PageRank, k-cores and robustness.

Reads the bundled Atlas export (app/dist/atlas-data.json.gz), so it runs
without the raw SNAP TSVs. Each export link is [source, target, month, negative,
total]; summing over months gives the directed pair table. Results go to
results/network_structure.json.

    python src/13_network_structure.py
"""

import gzip
import json
import math
from collections import Counter

import igraph as ig
import numpy as np

from common import ROOT, RESULTS, SEED

ATLAS = ROOT / "app" / "dist" / "atlas-data.json.gz"
OUT = RESULTS / "network_structure.json"
PATH_SOURCES = 1000


def log2_bins(values):
    """Count values in bins 1, 2-3, 4-7, ... (zeros reported separately)."""
    values = np.asarray(values)
    out = [{"bin": "0", "count": int((values == 0).sum())}]
    lo = 1
    while lo <= values.max():
        hi = 2 * lo - 1
        label = str(lo) if lo == hi else f"{lo}-{hi}"
        out.append({"bin": label, "count": int(((values >= lo) & (values <= hi)).sum())})
        lo *= 2
    return out


def power_law_alpha(values, kmin):
    """Discrete power-law MLE approximation (Clauset, Shalizi and Newman 2009)."""
    tail = np.asarray([v for v in values if v >= kmin], dtype=float)
    return float(1 + len(tail) / np.log(tail / (kmin - 0.5)).sum()), int(len(tail))


def main():
    data = json.load(gzip.open(ATLAS, "rt", encoding="utf-8"))
    names = [node[0] for node in data["nodes"]]
    n = len(names)

    pairs = {}
    for s, t, _month, neg, total in data["links"]:
        p = pairs.setdefault((s, t), [0, 0])
        p[0] += neg
        p[1] += total
    edges = list(pairs)
    neg = np.array([pairs[e][0] for e in edges])
    tot = np.array([pairs[e][1] for e in edges])
    assert tot.sum() == 858488, tot.sum()

    g = ig.Graph(n=n, edges=edges, directed=True)
    g.vs["name"] = names
    g.es["neg"] = neg.tolist()
    g.es["total"] = tot.tolist()

    res = {"source": "app/dist/atlas-data.json.gz", "nodes": n, "directed_pairs": len(edges),
           "hyperlinks": int(tot.sum()), "negative_links": int(neg.sum())}

    # Degrees (distinct neighbours, the simple directed graph)
    outd = np.array(g.outdegree())
    ind = np.array(g.indegree())
    und = g.as_undirected(mode="collapse")
    deg = np.array(und.degree())
    res["degree"] = {
        "mean_out": float(outd.mean()), "median_out": float(np.median(outd)), "max_out": int(outd.max()),
        "mean_in": float(ind.mean()), "median_in": float(np.median(ind)), "max_in": int(ind.max()),
        "mean_total": float(deg.mean()), "median_total": float(np.median(deg)), "max_total": int(deg.max()),
        "share_out_zero": float((outd == 0).mean()), "share_in_zero": float((ind == 0).mean()),
        "share_total_one": float((deg == 1).mean()),
        "top_out": [{"name": names[i], "out": int(outd[i])} for i in np.argsort(-outd)[:5]],
        "top_in": [{"name": names[i], "in": int(ind[i])} for i in np.argsort(-ind)[:5]],
        "out_bins": log2_bins(outd), "in_bins": log2_bins(ind),
    }
    for key, vals in (("alpha_out", outd), ("alpha_in", ind), ("alpha_total", deg)):
        a, ntail = power_law_alpha(vals, 10)
        res["degree"][key] = a
        res["degree"][key + "_tail_nodes"] = ntail
    res["degree"]["kmin"] = 10
    res["degree"]["assortativity_undirected"] = und.assortativity_degree(directed=False)

    # Components
    wcc = g.connected_components(mode="weak")
    scc = g.connected_components(mode="strong")
    res["components"] = {
        "weak_count": len(wcc), "largest_weak": max(wcc.sizes()), "largest_weak_share": max(wcc.sizes()) / n,
        "strong_count": len(scc), "largest_strong": max(scc.sizes()), "largest_strong_share": max(scc.sizes()) / n,
    }

    # Reciprocity
    rec_all = g.reciprocity(ignore_loops=True, mode="default")
    negg = ig.Graph(n=n, edges=[e for e, k in zip(edges, neg) if k > 0], directed=True)
    res["reciprocity"] = {"all_pairs": rec_all, "negative_pairs": negg.reciprocity(ignore_loops=True)}

    # Paths on the largest weak component, undirected
    lcc = und.connected_components().giant()
    rng = np.random.default_rng(SEED)
    sources = rng.choice(lcc.vcount(), size=PATH_SOURCES, replace=False)
    dist_counts = Counter()
    ecc_max = 0
    for s in sources:
        d = np.array(lcc.distances(source=int(s))[0])
        d = d[np.isfinite(d) & (d > 0)].astype(int)
        dist_counts.update(d.tolist())
        ecc_max = max(ecc_max, int(d.max()))
    total_pairs = sum(dist_counts.values())
    dist = {int(k): v / total_pairs for k, v in sorted(dist_counts.items())}
    mean_path = sum(k * v for k, v in dist.items())
    cum, eff = 0.0, None
    for k, v in dist.items():
        cum += v
        if eff is None and cum >= 0.9:
            eff = k
    # Double sweep lower bound on the diameter
    far = int(np.argmax(lcc.distances(source=int(sources[0]))[0]))
    d2 = np.array(lcc.distances(source=far)[0])
    sweep = int(d2.max())
    far2 = int(np.argmax(d2))
    lcc_deg = np.array(lcc.degree())
    k_mean = lcc_deg.mean()
    res["paths"] = {
        "component_nodes": lcc.vcount(), "component_edges": lcc.ecount(), "sampled_sources": PATH_SOURCES,
        "mean_shortest_path": mean_path, "effective_diameter_90": eff,
        "max_distance_seen": max(ecc_max, sweep),
        "diameter_example": [lcc.vs[far]["name"], lcc.vs[far2]["name"]],
        "distance_distribution": dist,
        "random_graph_expected_path": math.log(lcc.vcount()) / math.log(k_mean),
        "mean_degree": float(k_mean),
    }
    # Directed reachability on the largest strong component
    sg = g.connected_components(mode="strong").giant()
    dcount = Counter()
    for s in rng.choice(sg.vcount(), size=300, replace=False):
        d = np.array(sg.distances(source=int(s), mode="out")[0])
        dcount.update(d[d > 0].astype(int).tolist())
    tp = sum(dcount.values())
    res["paths"]["directed_scc_mean_path"] = sum(k * v for k, v in dcount.items()) / tp

    # Clustering
    density = 2 * und.ecount() / (und.vcount() * (und.vcount() - 1))
    res["clustering"] = {
        "transitivity_global": und.transitivity_undirected(),
        "average_local": und.transitivity_avglocal_undirected(mode="zero"),
        "random_graph_expected": density,
        "density": density,
    }

    # Centrality: PageRank on all links and on negative links (weighted by counts)
    pr_all = np.array(g.pagerank(weights="total", directed=True))
    neg_edges = [e for e, k in zip(edges, neg) if k > 0]
    negw = ig.Graph(n=n, edges=neg_edges, directed=True)
    negw.es["w"] = [int(k) for k in neg if k > 0]
    pr_neg = np.array(negw.pagerank(weights="w", directed=True))
    neg_in = np.zeros(n)
    neg_out = np.zeros(n)
    for (s, t), k in zip(edges, neg):
        neg_in[t] += k
        neg_out[s] += k
    rank = lambda a: [{"name": names[i], "score": float(a[i]), "neg_in": int(neg_in[i]),
                       "in_degree": int(ind[i])} for i in np.argsort(-a)[:10]]
    from scipy.stats import spearmanr
    res["pagerank"] = {
        "top_all": rank(pr_all), "top_negative": rank(pr_neg),
        "spearman_all_vs_negative": float(spearmanr(pr_all, pr_neg).statistic),
        "top10_overlap": len(set(np.argsort(-pr_all)[:10]) & set(np.argsort(-pr_neg)[:10])),
        "top1pct_all_share_of_negative_received": float(
            neg_in[np.argsort(-pr_all)[: math.ceil(n / 100)]].sum() / neg_in.sum()),
    }
    res["top_negative_senders"] = [{"name": names[i], "neg_out": int(neg_out[i])} for i in np.argsort(-neg_out)[:10]]

    # k-core
    core = np.array(und.coreness())
    kmax = int(core.max())
    inner = core >= kmax
    neg_inner = sum(k for (s, t), k in zip(edges, neg) if inner[s] and inner[t])
    res["kcore"] = {"max_core": kmax, "max_core_nodes": int(inner.sum()),
                    "neg_links_inside_max_core_share": neg_inner / neg.sum(),
                    "all_links_inside_max_core_share": float(sum(t for (s, d), t in zip(edges, tot)
                                                                 if inner[s] and inner[d]) / tot.sum())}

    # Robustness: giant component after removing nodes
    fracs = [0, 0.001, 0.0025, 0.005, 0.01, 0.02, 0.03, 0.05, 0.075, 0.10]
    order_deg = np.argsort(-deg)
    order_neg = np.argsort(-(neg_out + neg_in))
    order_rand = rng.permutation(n)
    rob = []
    for f in fracs:
        k = int(round(f * n))
        row = {"removed_share": f, "removed_nodes": k}
        for label, order in (("degree", order_deg), ("negative_activity", order_neg), ("random", order_rand)):
            h = und.copy()
            h.delete_vertices(order[:k].tolist())
            row[label] = max(h.connected_components().sizes()) / n
        # Negative links left when the most negative senders are removed
        rob.append(row)
    res["robustness"] = rob
    # Negativity left when removing top negative senders
    sorted_out = np.sort(neg_out)[::-1]
    res["negativity_removal"] = [{"removed_share": f,
                                  "negative_links_left": float(1 - sorted_out[: int(round(f * n))].sum() / neg.sum())}
                                 for f in fracs]

    # Spectrum: second eigenvalue of the random walk on the giant component
    from scipy.sparse import csr_matrix, diags
    from scipy.sparse.linalg import eigsh
    A = csr_matrix((np.ones(2 * lcc.ecount()),
                    (np.r_[[e[0] for e in lcc.get_edgelist()], [e[1] for e in lcc.get_edgelist()]],
                     np.r_[[e[1] for e in lcc.get_edgelist()], [e[0] for e in lcc.get_edgelist()]])),
                   shape=(lcc.vcount(), lcc.vcount()))
    dinv = diags(1 / np.sqrt(lcc_deg))
    S = dinv @ A @ dinv
    vals = eigsh(S, k=6, which="LA", return_eigenvectors=False)
    vals = sorted(vals, reverse=True)
    res["spectrum"] = {"normalized_adjacency_top": [float(v) for v in vals],
                       "spectral_gap": float(1 - vals[1]),
                       "note": "Eigenvalues of D^-1/2 A D^-1/2 on the undirected giant component; "
                               "1 - lambda_2 is the normalized Laplacian's second-smallest eigenvalue."}

    OUT.write_text(json.dumps(res, indent=1), encoding="utf-8")
    print(json.dumps({k: v for k, v in res.items() if k not in ("robustness",)}, indent=1)[:6000])
    print(json.dumps(res["robustness"], indent=0))


if __name__ == "__main__":
    main()
