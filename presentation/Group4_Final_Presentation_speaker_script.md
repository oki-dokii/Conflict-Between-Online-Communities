# Conflict Between Online Communities: speaker script

Group 4 · Saturday 5 December · 25 minutes to present, 15 for questions.

The same text is in the PowerPoint speaker notes. Words in [brackets] are actions, not to be read out.

## Soham (about 6:15)

### Slide 1: Title (about 0:40)

Good morning everyone. We are group 4, and our project is "Conflict Between Online Communities".

I'm Soham, and with me are Ansh, Ridwan and Kkshiteej.

In simple words: Reddit communities link to each other all the time, and sometimes that link is an attack. We turned all of those links into one big network and asked what conflict between communities looks like.

[Point at the list] We'll go one by one. I'll explain the problem, the data and how we built the network. Ansh will show who sends the negativity and how the network holds together. Ridwan will show whether conflict repeats and what it looks like. And Kkshiteej will do a live demo of the website we built and wrap up with our findings.

**If someone asks:**

- *Which group / project is this?* Group 4, project 'Conflict between online communities', mentor Ashashree.

### Slide 2: Part 1: Soham (about 0:05)

[No need to stop here. Just say:] Let me start with the problem we set out to study.

### Slide 3: The problem: when one community attacks another (about 1:00)

So, the problem.

Reddit is made of tens of thousands of communities called subreddits. They don't live alone. A post in one subreddit very often links to another subreddit. Most of these links are harmless, like "hey, look at this thread". But about one in ten is negative: one community pointing at another one to make fun of it or criticise it.

Why does that matter? An earlier Stanford study by Kumar and others showed that these negative links can send a crowd of angry users into the target community. People call that "brigading". So conflict between communities is a real problem for moderators.

Our idea was: if we treat all of this as a network, can we understand where conflict comes from, where it goes, and whether it keeps coming back?

[Point at the four cards] We broke that into four questions. One: is negativity spread out, or is it a few troublemakers? Two: what does the network itself look like? Three: does the old idea "the enemy of my enemy is my friend" hold here? And four: does conflict repeat, who gets targeted, and what does the language look like?

**If someone asks:**

- *Why is this a network question and not just text classification?* Because our questions are about structure: who links to whom, hubs, triangles, repeated pairs and communities. The text is only one part.
- *What exactly is 'brigading'?* When users from one community follow a link and flood another community with comments or votes. Kumar et al. measured this in the same dataset.

### Slide 4: Our network: subreddits are nodes, hyperlinks are signed edges (about 1:20)

Now, how did we turn this into a network?

[Point at the definitions] A node is a subreddit. There are about 67,000 of them. An edge is a hyperlink: a post in subreddit A that links to subreddit B. There are about 858,000 links, sitting on about 340,000 different sender-target pairs.

Every edge has a direction, so we know who is the sender and who is the target. Every edge also has a sign: minus one if it is negative, plus one if it is neutral or positive. About 9.6% are negative. These labels were made by a sentiment classifier from the dataset authors, not by us. And every link has a date, over 41 months, from the end of 2013 to April 2017.

[Point at the diagram] For example, if r/subredditdrama links to a thread on r/askreddit to make fun of it, that's a red, negative arrow.

Why this model? Because direction lets us separate attackers from targets. The sign lets us test balance theory. And because we keep the counts and dates, we can ask whether conflict repeats.

We also have extra information: 86 text features for each link, like how many angry words it has, and an embedding for each subreddit based on which users post there. Ridwan will use those later.

**If someone asks:**

- *Why not an undirected graph?* Then we couldn't tell the attacker from the target, and most of our questions are about that difference. We do use the undirected version for paths, clustering and communities.
- *Why do you count 67,180 nodes when SNAP says 55,863?* We count every subreddit name that appears in either file. That matches the Netzschleuder copy of the same data.
- *Who decided what is negative?* The dataset authors trained a sentiment classifier. So all our results are about classifier-labelled negativity.

### Slide 5: Method: one pipeline from raw files to results (about 0:50)

Here's how we built it, in four steps.

[Point left to right] First, we checked the raw files: every one of the 858,000 rows, and we merged the links from post titles and post bodies. Then we built a table of sender-target pairs and a graph.

Second, we measured the network: degree, paths, centrality, communities, balance, robustness and embeddings.

Third, and this is important for us: we always compare with chance. We shuffle the signs hundreds of times while keeping the network fixed, and check if the real network is different from those random versions.

And fourth, we share it: figures, one results file, and a website Kkshiteej will show you.

[Point at the bottom] A few choices we made: we keep every link, we always compare with a random version, and we fixed the random seed so anyone can reproduce our numbers.

**If someone asks:**

- *What exactly is a null model / shuffle?* We keep the same network and the same number of negative links, but put the negative labels on random edges. If the real network looks the same as the shuffled ones, the pattern is just chance.
- *How long does it take to run?* Each heavy script runs in under two minutes on a laptop.

### Slide 6: Degree distribution: most subreddits are tiny, a few are huge hubs (about 1:10)

Now the first piece of network analysis: the degree distribution. Degree here means how many different subreddits you are connected to.

[Point at the chart] The bars show how many subreddits have each degree, and the y-axis is on a log scale. You can see the bars drop steadily as degree grows. That straight-ish drop on a log scale is what we call a heavy tail.

[Point at the cards] In plain words: the typical subreddit is tiny. The median is one, so half of all subreddits are connected to just one other subreddit. But a few are giant hubs: more than 5,400 subreddits link to r/askreddit, and r/bestof links out to over 3,000.

If we fit a power law to the tail, the exponent is about 1.9, which is close to what you see in many real-world networks. We also found the network is disassortative: hubs mostly connect to small subreddits, not to each other.

What does this tell us about conflict? Since a handful of nodes have most of the connections, we should expect a handful of nodes to matter a lot for conflict too. Ansh will show that this is exactly what happens.

**If someone asks:**

- *Is it really a power law?* We only did a quick fit with Clauset's method above degree 10, giving about 1.9 to 2.0. We'd call it heavy-tailed; we didn't run a formal test against other distributions.
- *What about the subreddits with degree zero?* They have no outgoing (17%) or no incoming (49%) links. A log axis can't show zero, so they are left off the chart.
- *Which degree is this?* Distinct neighbours, not number of links. A pair linked 100 times counts once here.

### Slide 7: Paths and clustering: a small world, about 4 steps apart (about 1:10)

Next: paths, distances and clustering.

[Point at the chart] We took a thousand random subreddits and measured the shortest path from each of them to every other subreddit. Almost all pairs are 3 or 4 steps apart.

[Point at the cards] On average it's about 3.7 steps. A random network of the same size would need about 5. 90% of all pairs are within 5 steps, and the longest path we found is 14 steps. So the effective diameter is 5. And almost 98% of subreddits sit in one big connected piece.

The other thing is clustering. Our network has around 400 times more triangles than a random network with the same number of edges. Short paths plus lots of triangles is what we call a "small world".

Why does this matter for conflict? Short paths mean any community is only a few hops from any other, so conflict has easy routes to travel. And all those triangles are what lets Ansh test balance theory later.

That's my part. Now Ansh will show you who is sending all this negativity.

**If someone asks:**

- *How did you get the diameter for 65,000 nodes?* We ran breadth-first search from 1,000 random sources and also a 'double sweep' from the farthest node. So 14 is the longest path we found, a lower bound for the exact diameter.
- *Directed or undirected paths?* These are undirected. Following arrows only, inside the strongly connected core, the average is 3.9 steps.
- *Where does the 'random network' number come from?* For a random graph, average path ≈ ln(n) / ln(average degree), using our n and average degree.

## Ansh (about 6:25)

### Slide 8: Part 2: Ansh (about 0:05)

Thanks, Soham. I'll start with the first question: who is actually sending the negative links?

### Slide 9: A tiny group sends most of the negativity (about 1:10)

This is a Lorenz curve. We line up all 67,000 subreddits from the one that sends the fewest links to the one that sends the most, and add up their share as we go.

If everyone sent the same amount, you'd get the grey diagonal. The further the curve sags below it, the more unequal it is.

[Point at the blue line] Blue is all links. It's already unequal, which fits what Soham showed: a few hubs do most of the linking.

[Point at the red line] But red, the negative links, is even more extreme. It stays flat near zero and then shoots up right at the end.

[Point at the cards] In numbers: just 68 subreddits, that's the top 0.1%, send half of all negative links. The top 1% send almost 79% of negative links, but only 52% of ordinary links. So it's not just "busy subreddits link more". Negativity is extra concentrated. The Gini coefficient is 0.98, where 1 would mean one subreddit sends everything.

And who are they? r/subredditdrama, r/bestof and r/drama: communities whose whole purpose is pointing at things happening elsewhere on Reddit.

**If someone asks:**

- *Isn't this just because big subreddits link more?* That's why we compare with all links. The top 1% send 52% of all links but 79% of negative links, so negativity is more concentrated than general activity.
- *What is a Gini coefficient?* A number from 0 (everyone equal) to 1 (one node has everything). It's twice the area between the Lorenz curve and the diagonal.

### Slide 10: Centrality: popular hubs get attacked, attackers are bridges (about 1:10)

Next, centrality: which subreddits are the most important?

We used PageRank, the same idea Google used for web pages. A subreddit is important if important subreddits link to it.

[Point at the table] On the left is PageRank using all links. On the right, PageRank using only negative links, so it's basically "who is the most important target of attacks". The two lists are almost the same: 8 of the top 10 match. r/askreddit, r/pics, r/funny, r/videos, r/worldnews.

[Point at the red number] In fact, the top 1% of subreddits by PageRank receive 69% of all negative links. So being popular makes you a target.

[Point at the bottom card] We also used betweenness centrality, which measures how often a subreddit sits on the shortest path between two others. The heaviest senders and the heaviest targets have high betweenness. The typical top sender is connected to 56 subreddits outside its own community. For a normal subreddit that number is zero. So the attackers act like bridges between different parts of Reddit.

**If someone asks:**

- *Why PageRank and not just in-degree?* PageRank also counts who links to you. A link from a big hub counts more than one from a tiny subreddit. Here they mostly agree.
- *How did you compute betweenness on 67,000 nodes?* We estimated it from 256 random starting nodes and scaled it up. Exact betweenness would be too slow.

### Slide 11: Robustness: remove the hubs and the network falls apart (about 1:00)

Now robustness: what happens if we start deleting subreddits?

[Point at the grey line] If we remove subreddits at random, the network barely notices. Even after removing 10%, 84% of subreddits are still connected in one piece.

[Point at the blue line] But if we remove the biggest hubs first, it collapses fast. Remove just 1% and the giant piece drops to 63%. Remove 10% and it's basically gone: less than 1% left.

This is the classic result for hub-based networks: very robust to random failure, very fragile to targeted attack. The red line, where we remove the most negative subreddits first, is in between, because many conflict-heavy subreddits are also hubs.

[Point at the red card] And here's the practical side. If the top 1% of negative senders simply stopped, 79% of all negative links would disappear. So moderation aimed at a few communities could remove most of the conflict, while the rest of the network would stay connected.

**If someone asks:**

- *Is that realistic? You can't delete subreddits.* Reddit actually banned some of these communities later. But we treat it as a 'what if' to show how much the structure depends on a few nodes.
- *Why does 'remove most negative' fall more slowly than 'remove hubs'?* Some heavy negative subreddits, like small drama communities, are not the biggest hubs, so removing them disconnects less.

### Slide 12: Communities: conflict crosses group borders a little more (about 1:10)

Next, communities. We ran the Louvain algorithm, which groups subreddits that link to each other a lot. It found about 124 communities, with modularity 0.42, which means a clear group structure.

[Point at the chart] Then we asked: do negative links stay inside a community, or go to other communities? About 62% of negative links stay inside. By chance we'd expect about 65%. So negative links cross community borders a bit more than chance, about 3 points. Ordinary links match chance almost exactly.

[Point at the cards] Two more things. We also grouped subreddits by shared users, using the embeddings. Those groups have almost nothing to do with the link communities: the NMI is 0.01. So "who links to whom" and "who shares users" are two different maps of Reddit.

The Laplacian spectrum backs up the community story. The spectral gap is tiny, 0.002, which means a random walker gets stuck inside groups for a long time before it escapes.

[Point at the bottom] And the k-core: the tightly connected center of the network, 261 subreddits, holds 36% of all negative links but only 20% of ordinary links. So conflict is concentrated in the core.

**If someone asks:**

- *What's modularity?* It compares how many edges fall inside the groups with how many we'd expect at random. Above about 0.3 is usually considered clear community structure.
- *Is Louvain stable?* We ran it with 5 seeds. The modularity was always 0.41 to 0.42, and the average agreement (ARI) between runs was 0.55, so the exact borders move a bit.
- *What's the spectral gap here?* The second-smallest eigenvalue of the normalized Laplacian on the giant component. A small value means the graph has bottlenecks and a random walk mixes slowly.

### Slide 13: Structural balance: is the enemy of my enemy my friend? (about 0:50)

Now a classic idea from the course: structural balance. It's the "enemy of my enemy is my friend" rule.

[Point at the four triangles] Take any three subreddits that are all linked. Count the negative edges. Zero negatives, three friends: balanced. Two negatives, two allies with a common enemy: also balanced. One or three negatives are unbalanced. Balance theory says real networks should have more balanced triangles than chance.

We have about 2.4 million triangles to test.

[Point at the bottom] But before testing, we had to make two choices. First, a pair can have both positive and negative links, so when is the pair "negative"? We tried two rules: any negative link, or a negative majority. Second, what is "chance"? We can shuffle signs across the whole network, or shuffle them only within each sender's own links, so that heavy senders stay heavy. And that second choice turns out to change the answer completely.

**If someone asks:**

- *Why ignore direction for triangles?* Balance theory is about undirected relationships, so we merge both directions of a pair before checking triangles.

### Slide 14: The balance verdict depends on what you call 'chance' (about 1:00)

Here's the result. Look at the left group, the "any negative" rule.

[Point at the dark bar] In the real network, 57% of triangles are balanced.

[Point at the grey bar] If we shuffle signs across the whole network, we'd expect 70%. So it looks like Reddit is very unbalanced. The z-score is minus 64, a huge difference.

[Point at the green bar] But if we shuffle more carefully, keeping each sender's own amount of negativity fixed, we expect 57.1%. That's the same as the real network. The z-score is minus 0.45, so there's no difference at all.

So what's going on? The first shuffle spreads negativity evenly over everyone. But in reality, as we saw, a few subreddits send almost all of it. Once we keep that fact, the "imbalance" disappears. The majority rule on the right gives small gaps either way.

So our verdict is: Reddit is not strongly balanced or unbalanced. The pattern comes from who sends negativity, not from "enemy of my enemy" logic. This was one of our own contributions, and Ridwan will come back to it.

Over to Ridwan.

**If someone asks:**

- *Why is the within-sender shuffle the fairer comparison?* Because it keeps the one thing we already know is true, that a few senders produce most negativity, and only randomises where their negative links land.
- *Did you check other rules?* Yes, the majority rule. Real 84.1%, whole-network shuffle 84.5%, within-sender shuffle 84.9%. Small gaps both ways.
- *How many shuffles?* 1,000 for each rule and each null model.

## Ridwan (about 6:15)

### Slide 15: Part 3: Ridwan (about 0:05)

Thanks, Ansh. My part is about time and content: does conflict come back, whom does it target, and what does it say?

### Slide 16: Conflict comes back to the same pairs (about 1:00)

First: does conflict come back?

To test this fairly we split the data in time. We look at pairs before 2016, and then check what happens from 2016 onward. That way the cause always comes before the effect.

[Point at the first card] If subreddit A attacked subreddit B before 2016, there's a 19% chance A attacks B again later. For pairs that weren't negative before, it's only 2.5%. That's about 7.7 times more likely.

[Point at the second card] It also spreads to neighbours. If A attacked one of C's neighbours before 2016, then A is three times more likely to later attack C itself.

[Point at the right card] And here's something that surprised us: the targets almost never fight back. Only 6.7% of negative pairs get a negative link in return. A random shuffle would give 10%, and ordinary links are returned 18% of the time. So conflict on Reddit is mostly one-way.

But wait: that 7.7 times might be too big. Let me explain why on the next slide.

**If someone asks:**

- *Why split at 2016?* It roughly halves the links (455k before, 403k after), and it makes sure the 'before' period really comes before the 'after' period.
- *Is this causal?* No. It's a time-ordered association. Something else, like a long-running rivalry, could drive both.

### Slide 17: Compare like with like: the effect drops to about 3× (about 1:10)

So why could 7.7 times be misleading?

[Point at the top card] Think about it: some pairs link to each other all the time. A pair with 50 links has 50 chances to get a negative label, both before and after 2016. A pair with one link has one chance. So busy pairs look "repeatedly negative" just because they're busy.

[Point at the middle card] To fix that, we compared like with like. We put pairs into groups by how many links they had before 2016: one link, two links, three or four, and so on. Then we compared negative and non-negative pairs only inside each group, and combined the groups with a standard method called Mantel–Haenszel.

[Point at the chart] The effect drops from 7.7 to about 3. If we also match on how active the pair is after 2016, it's 2.7. And inside the groups with 1 to 19 links, it stays between 2.7 and 3.3 every time.

[Point at the bottom card] So the honest headline is: an earlier negative link roughly triples the chance of a later one. It's smaller than the crude number, but it's clearly real. The confidence interval is 2.9 to 3.2.

**If someone asks:**

- *What is Mantel–Haenszel?* A way to combine risk ratios from several groups into one, giving more weight to bigger groups. It's the standard way to adjust for a confounder you've grouped on.
- *Why does the ratio go up for very busy pairs?* In the 50+ link groups almost every pair with early negativity is negative again, and there are very few clean pairs to compare with, so those ratios are large but noisy.

### Slide 18: Embeddings: negative links go to strangers (about 1:00)

Now, whom do negative links target? Friends, or strangers?

[Point at the top card] We used the embeddings. Each subreddit has a vector built from which users post there, so two subreddits are close if they share a lot of users. For every link, we ranked all 31,000 other subreddits by how close they are to the sender, and checked where the target lands. Rank 1 means the closest possible.

[Point at the chart] Ordinary links go to close neighbours: the median rank is about 8,000. Negative links land at about 16,000. That's even a bit further than a completely random subreddit. So negative links go to communities that share almost no users with the sender. They're aimed at strangers, not neighbours.

[Point at the bottom card] We also built our own embedding with DeepWalk: we did random walks on the hyperlink graph and trained word2vec-style vectors on them. Those vectors agree quite well with the shared-user vectors, a correlation of about 0.6. So "where you sit in the link network" and "who your users are" tell a similar story, a little less so for negative links.

**If someone asks:**

- *What's DeepWalk?* Random walks on the graph are treated like sentences, and each node like a word. A word2vec-style model then learns vectors so that nodes that appear near each other on walks get similar vectors.
- *Did you account for degree?* Yes, we also checked within degree bins and with one link per pair. Negative targets are still further away than ordinary targets in every bin.

### Slide 19: Language: angry words drive the labels, and structure alone predicts weakly (about 1:00)

What do negative links actually say? We don't have the raw text, but every link comes with 86 text features, like word counts from LIWC and sentiment scores from VADER.

[Point at the chart] The biggest differences are what you'd expect: negative posts use far more negative-emotion words, anger words, swear words, and have a more negative overall tone. That's partly because the labels themselves come from a sentiment classifier.

[Point at the top card] Then we trained models to predict the label, and we tested them on subreddits the model had never seen. With all features, the PR-AUC is 0.64. Guessing would give 0.10. When we remove the 9 sentiment features, it drops to 0.42, but that's still 4 times better than guessing. So other parts of the text, like style and topic, still carry signal.

[Point at the bottom card] Finally, can the network alone predict a negative link? Using only degree, shared users and whether both are in the same community, trained on 2015 and tested from 2016, we get 0.16 against 0.11 by guessing. So structure helps a little, but you really need the text.

**If someone asks:**

- *Why PR-AUC and not accuracy?* Only about 10% of links are negative. A model that always says 'not negative' would be 90% accurate. PR-AUC focuses on how well we find the rare negative ones.
- *Why test on unseen subreddits?* So the model can't just memorise that r/subredditdrama is always negative. It has to learn from the text.

### Slide 20: Our own contribution: two questions the data alone doesn't answer (about 1:00)

This slide is about what we think is our own contribution, beyond running standard measures.

[Point left] The first one is the balance test Ansh showed. The usual way to test balance is to shuffle signs across the whole network. Our question was: is Reddit really unbalanced, or does it just look that way because a few subreddits send most of the negativity? So we designed a second random version that keeps each sender's own amount of negativity fixed. With that, the huge gap, z of minus 64, goes to basically zero. So our interpretation is that the balance result depends on the null model, and heavy senders explain the pattern.

[Point right] The second one is the repeat test I just showed. The crude number says conflict is 7.7 times more likely to repeat. We asked if that's just busy pairs being busy. By splitting in time and comparing only pairs with the same activity, we got about 3 times. Still real, but much smaller.

[Point at the bottom] And the common lesson for us: a striking number in a network means nothing until you ask, what would chance look like?

**If someone asks:**

- *Is the within-sender null your own invention?* Conditioning a null on node-level activity is a known idea in network science. Applying it to balance on this dataset, and showing it erases the effect, is our own analysis and interpretation.

### Slide 21: Limitations and what we'd try next (about 1:00)

Of course, our work has limitations.

[Point left] The biggest one: the negative labels come from a classifier. So strictly, everything we said is about "classifier-labelled negativity". Some links will be wrong.

Second, we don't have the raw text of the posts, only 86 pre-computed features.

Third, more than half of subreddits don't have a shared-user embedding. They're mostly tiny ones, so we still cover 93% of negative links, but it's a gap.

And fourth, everything is an association, not a cause. Even when we split by time, a long rivalry could explain both the early and the later conflict.

[Point right] What would we try next? We'd hand-label a sample to see how wrong the classifier is. We'd follow users to see if they really move from the sender to the target after an attack. We'd try signed graph embeddings to predict who attacks whom next. And we'd love to test newer Reddit data, after Reddit banned several of these communities.

Now Kkshiteej will show you all of this live.

**If someone asks:**

- *How bad could classifier errors be?* The dataset authors report good but not perfect accuracy. Random errors would mostly weaken our effects. Errors that cluster in certain communities could bias them, which is why hand-labelling is our first next step.

## Kkshiteej (about 6:30)

### Slide 22: Part 4: Kkshiteej (about 0:05)

Thanks, Ridwan. Let me show you all of this on real data.

### Slide 23: The Conflict Atlas: explore any community (about 0:40)

Thanks, Ridwan. Numbers are nice, but we wanted a way to actually see the conflict. So we built a website called the Conflict Atlas.

[Point at the screenshot] It loads all 858,000 real links from the dataset, right in your browser.

[Point at the four items] It has four main parts. A map, where every subreddit is placed by how many users it shares with others. A "who links to whom" view showing attackers and targets. A timeline so you can pick any months. And an analytics tab with the results my teammates just showed.

Let me switch to the browser.

[ACTION: switch to the browser tab with the Atlas already open. Have it loaded BEFORE the talk starts.]

**If someone asks:**

- *How did you build the map?* We took the 300-number shared-user embeddings and squashed them to 2D with UMAP, fixed seed 42, so the picture is the same every time.
- *Does it need a server?* No. It's a static site; the data is one compressed JSON file, and everything else runs in the browser.

### Slide 24: Live demo: r/books, March to August 2016 (about 3:30 (live))

[In the browser. Keep this slide ready as a backup.]

STEP 1. [Type "books" in Search Reddit and pick r/books. Set the month menus to 2016-03 and 2016-08.]
"I'll follow one ordinary community: r/books, between March and August 2016. That's its busiest stretch for negative links. You can see it on the map here, in its community colour."

STEP 2. [Click "Who links to whom?"]
"This view puts r/books in the middle. On the left are the communities that sent it negative links, on the right the ones it sent negative links to. 35 negative links came in from 31 different subreddits, and only 2 went out. Look at who's on the left: r/badliterature, r/circlebroke2, r/subredditdrama. Those are exactly the kind of drama communities Ansh showed in the Lorenz curve. And r/books barely fights back, just like Ridwan's reciprocity result."

STEP 3. [Click the top counterpart, for example r/subredditdrama.]
"If I click one of them, I get the pair dossier: how many links went each way, and how many of all their links were negative. So we always see the negative count next to the total."

STEP 4. [Go back to the Atlas. Change "Colour and group by" from Structural community to Shared-user cluster.]
"Here I switch the colours from link communities to shared-user clusters. The colours regroup completely. That's Ansh's point: who links to whom and who shares users are two very different maps of Reddit."

STEP 5. [Click "All". Drag across the timeline.]
"If I zoom out to the full period and drag along the timeline, you can see the negative links are spread over 39 months. It's not one single fight; it keeps coming back, like Ridwan showed."

STEP 6. [Open Analytics → Structural balance. Under "Any negative link", switch from Global shuffle to Within-sender shuffle.]
"And finally our balance result, live. With the global shuffle, Reddit looks very unbalanced, z of about minus 64. Switch to the within-sender shuffle, and it becomes minus 0.45. No difference. That's our own contribution in one click."

[Switch back to the slides.]
"So that's the Atlas. Let me sum up what we found."

**If someone asks:**

- *Can I try another subreddit?* Sure, any name in the dataset works. [Type the one they suggest. If it has no negative links, say so and switch back to r/books.]
- *Why are some subreddits grey or missing from the map?* They have no shared-user embedding, so they have no map position. They still have a timeline and links.

### Slide 25: What we found (about 1:15)

So, putting it all together, five findings.

One: conflict is concentrated. 68 subreddits send half of all negative links.

Two: the network is hub-shaped. It's a small world where everyone is about 4 steps apart, and it falls apart quickly if you remove the hubs.

Three: attacks are aimed at the popular and the far away. The most central subreddits receive most attacks, and the targets usually share very few users with the attacker.

Four: it's not really about balance. Reddit only looks unbalanced until you account for the heavy senders.

Five: conflict repeats, but about 3 times, not almost 8 times. And the targets rarely fight back.

[Point at the right card] What surprised us most? How much the balance answer changed just by choosing a different random baseline. That targets almost never attack back. And that attacks go to strangers rather than to neighbouring communities.

**If someone asks:**

- *If you had to give one sentence?* Conflict on Reddit is driven by a small number of communities that attack popular, distant targets, and once you account for that, a lot of the 'surprising' network patterns go away.

### Slide 26: Who did what (about 0:20)

Here's who did what. The work was split evenly between the four of us. Each person built the analyses they presented today, and we all checked each other's numbers and worked on the slides together. I built the Atlas website and the demo.

### Slide 27: Tools and citations (about 0:30)

Finally, tools and sources.

We used two GenAI tools. Claude and Claude Code helped us write and debug the analysis scripts, check numbers and draft the slides. ChatGPT and Codex helped us build and host the website. Every number on the slides comes from our own results files, and we checked them.

The data is from Stanford's SNAP: the Reddit hyperlink network and the subreddit embeddings. We used Python with igraph, pandas, scikit-learn and UMAP.

And the main papers are the Kumar et al. paper that introduced this dataset, Leskovec and Kleinberg on signed networks, and the Easley and Kleinberg textbook chapter on structural balance.

**If someone asks:**

- *What exactly did the AI write?* It helped with code and wording. The questions, the choice of null models and matching, and the interpretation are ours, and we can explain every number.

### Slide 28: Thank you / Questions (about 0:10, then questions)

That's our project. Thank you for listening! We're happy to take any questions.

[For questions: whoever presented that part answers first. Data and network setup, degree and paths: Soham. Concentration, centrality, robustness, communities, balance: Ansh. Repeats, embeddings, language, limitations: Ridwan. Website and demo: Kkshiteej. Anyone can add to an answer.]
