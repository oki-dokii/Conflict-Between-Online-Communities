"""Bundle the analysis results the public site's Analytics tab displays.

Reads results/key_numbers.json, results/network_structure.json,
results/monthly_link_stats.parquet and the Atlas export, and writes
app/dist/results.json. Lorenz curves are recomputed from the export's
directed-pair counts and checked against the Ginis saved by 02_node_stats.py.
Run after 02-11 and 13.
"""

import gzip
import json

import numpy as np
import pandas as pd

from common import PROCESSED, RESULTS, ROOT

CURVE_POINTS = 201


def load_atlas():
    path = next(p for p in [PROCESSED / "atlas_data.json", ROOT / "app/dist/atlas-data.json.gz"] if p.exists())
    opener = gzip.open if path.suffix == ".gz" else open
    with opener(path, "rt", encoding="utf-8") as handle:
        return json.load(handle)


def lorenz(values):
    """Cumulative share of links held by the lowest-ranked share of subreddits."""
    ordered = np.sort(np.asarray(values, dtype=float))
    total = ordered.sum()
    cumulative = np.concatenate([[0.0], np.cumsum(ordered) / total])
    population = np.linspace(0, 1, len(cumulative))
    gini = 1 - 2 * np.trapezoid(cumulative, population)
    grid = np.linspace(0, 1, CURVE_POINTS)
    # Dense sampling near the top, where nearly all of the mass sits.
    grid = np.unique(np.concatenate([grid, 1 - np.geomspace(1e-4, 0.2, 60)]))
    curve = np.interp(grid, population, cumulative)
    return gini, [[round(float(x), 5), round(float(y), 5)] for x, y in zip(grid, curve)]


def balance_view(section):
    out = {}
    for rule in ["any_negative", "majority_negative"]:
        block = section[rule]
        nulls = {"global": block, "within_sender": block["sender_conditioned"]}
        out[rule] = {
            "negative_edges": block["negative_edges"],
            "observed_balanced": block["balanced_fraction"],
            "observed_types": [t["observed"] for t in block["types"]],
            "nulls": {
                name: {
                    "balanced_mean": null["null_balanced_fraction_mean"],
                    "balanced_sd": null["null_balanced_fraction_std"],
                    "type_means": [t["null_mean"] for t in null["types"]],
                    "type_z": [t["z_score"] for t in null["types"]],
                }
                for name, null in nulls.items()
            },
        }
    return {"triangles": section["triangles"], "shuffles": section["shuffles_per_rule"], "rules": out}


def structure_view(net):
    """Degree, paths, centrality and robustness from 13_network_structure.py."""
    degree, paths, pagerank = net["degree"], net["paths"], net["pagerank"]
    return {
        "nodes": net["nodes"], "directed_pairs": net["directed_pairs"],
        "degree": {k: degree[k] for k in ["median_total", "share_total_one", "alpha_out", "alpha_in",
                                          "alpha_total", "kmin", "assortativity_undirected"]}
        | {"top_in": degree["top_in"][0], "top_out": degree["top_out"][0],
           "in_bins": degree["in_bins"], "out_bins": degree["out_bins"]},
        "components": net["components"],
        "reciprocity": net["reciprocity"],
        "paths": {k: paths[k] for k in ["sampled_sources", "mean_shortest_path", "random_graph_expected_path",
                                        "effective_diameter_90", "max_distance_seen", "distance_distribution"]},
        "clustering": {k: net["clustering"][k] for k in ["transitivity_global", "random_graph_expected"]},
        "pagerank": {"top_all": [r["name"] for r in pagerank["top_all"]],
                     "top_negative": [r["name"] for r in pagerank["top_negative"]],
                     "top10_overlap": pagerank["top10_overlap"],
                     "top1pct_share_of_negative_received": pagerank["top1pct_all_share_of_negative_received"]},
        "kcore": net["kcore"],
        "robustness": net["robustness"],
        "negativity_removal": net["negativity_removal"],
        "spectral_gap": net["spectrum"]["spectral_gap"],
    }


def communities_view(section):
    structural = section["structural"]
    selected = next(r for r in structural["runs"] if r["seed"] == structural["selected_seed"])
    links = section["structural_links"]
    return {
        "selected_seed": structural["selected_seed"], "communities": selected["communities"],
        "modularity": selected["modularity"], "stability_mean_ari": structural["stability_mean_ari"],
        "component_nodes": section["component_nodes"], "graph_nodes": section["graph_nodes"],
        "clusters": section["embedding"]["selected_k"], "nmi": section["partition_nmi"],
        "shuffles": section["shuffles_per_partition"],
        "within": {key: {k: links[key][k] for k in ["links", "within_fraction", "null_mean", "observed_minus_null_pp"]}
                   for key in ["negative", "neutral_or_positive"]},
    }


def time_view():
    frame = pd.read_parquet(RESULTS / "monthly_link_stats.parquet")
    rows = []
    for row in frame.itertuples(index=False):
        rows.append({"month": row.month, "total_links": int(row.total_links), "negative_links": int(row.negative_links),
                     "negative_fraction": float(row.negative_fraction), "negative_senders": int(row.negative_senders),
                     "top_10_sender_share": float(row.top_10_sender_share), "boundary_month": bool(row.boundary_month)})
    return {"months": rows}


def targets_view(numbers):
    distance, repeat = numbers["distance"], numbers["repeat"]
    rank = distance["all_links"]["target_rank"]["groups"]
    dedup = distance["deduplicated_links"]["target_rank"]["groups"]
    later = repeat["temporal"]["later_active_pairs"]
    risk = lambda block: {"exposed": block["exposed"]["risk"], "unexposed": block["unexposed"]["risk"],
                          "exposed_pairs": block["exposed"]["pairs"], "unexposed_pairs": block["unexposed"]["pairs"],
                          "risk_ratio": block["risk_ratio"]}
    return {
        "candidates": distance["other_rank_candidates_per_source"],
        "median_rank": {k: rank[k]["median"] for k in ["negative", "neutral_or_positive", "random"]},
        "rows": {k: rank[k]["n"] for k in ["negative", "neutral_or_positive", "random"]},
        "median_rank_one_per_pair": {k: dedup[k]["median"] for k in ["negative", "neutral_or_positive"]},
        "reciprocity": repeat["comparisons"]["reciprocity"],
        "repeat_share": repeat["repeat_share"], "pairs_with_two_or_more": repeat["pairs_with_two_or_more"],
        "negative_directed_pairs": repeat["negative_directed_pairs"],
        "neighbour": risk(later["early_neighbour"]), "attacker": risk(later["early_attacker"]),
    }


def main():
    numbers = json.loads((RESULTS / "key_numbers.json").read_text(encoding="utf-8"))
    network = json.loads((RESULTS / "network_structure.json").read_text(encoding="utf-8"))
    atlas = load_atlas()
    n = len(atlas["nodes"])
    neg_out, all_out = np.zeros(n), np.zeros(n)
    for source, _target, _month, neg, total in atlas["links"]:
        neg_out[source] += neg
        all_out[source] += total
    curves = {}
    stats = numbers["node_stats"]
    for key, values, reference in [("negative_out", neg_out, stats["neg_out"]),
                                   ("all_out", all_out, stats["total_out"])]:
        gini, curve = lorenz(values)
        if abs(gini - reference["gini"]) > 1e-3:
            raise ValueError(f"{key} Gini {gini:.4f} differs from 02_node_stats.py ({reference['gini']:.4f})")
        curves[key] = {"gini": reference["gini"], "top_shares": {k: v["share"] for k, v in reference["top"].items()},
                       "curve": curve}

    language = numbers["language"]
    course = numbers["course"]
    repeat = numbers["repeat"]["temporal"]["early_pairs_including_later_inactive"]
    by_volume = numbers["repeat_by_volume"]
    site = {
        "balance": balance_view(numbers["balance"]),
        "lorenz": {"subreddits": n, **curves},
        "language": {
            "test_sources": language["test_sources"], "test_rows": language["test_rows"],
            "prevalence": language["test_negative_share"],
            "top_features": [{k: f[k] for k in ["feature", "description", "smd", "ci_low", "ci_high"]}
                             for f in language["top_features"][:10]],
            "models": language["models"],
            "removed": language["removed_sentiment_features"],
        },
        "deepwalk": course["embedding_comparison"],
        "betweenness": course["betweenness"],
        "prediction": course["prediction"],
        "repeat": {
            "crude": {"exposed": repeat["exposed"]["risk"], "unexposed": repeat["unexposed"]["risk"],
                      "risk_ratio": repeat["risk_ratio"]},
            "by_early_volume": [{"early_links": r["early_links"], "exposed_pairs": r["exposed"]["pairs"],
                                 "exposed_risk": r["exposed"]["risk"], "unexposed_pairs": r["unexposed"]["pairs"],
                                 "unexposed_risk": r["unexposed"]["risk"], "risk_ratio": r["risk_ratio"]}
                                for r in by_volume["by_early_volume"]],
            "matched": by_volume["early_volume_matched"],
            "later_active_matched": by_volume["later_active_pairs"]["early_and_later_volume_matched"],
        },
        "structure": structure_view(network),
        "communities": communities_view(numbers["communities"]),
        "time": time_view(),
        "targets": targets_view(numbers),
    }
    if network["nodes"] != n or network["hyperlinks"] != numbers["build"]["hyperlink_rows"]:
        raise ValueError("results/network_structure.json does not match the current build; rerun 13_network_structure.py")
    path = ROOT / "app/dist/results.json"
    path.write_text(json.dumps(site, separators=(",", ":"), allow_nan=False) + "\n", encoding="utf-8")
    print(f"Wrote {path.relative_to(ROOT)} ({path.stat().st_size / 1024:.1f} KiB); Lorenz Ginis match 02_node_stats.py")


if __name__ == "__main__":
    main()
