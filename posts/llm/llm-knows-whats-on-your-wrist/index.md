# LLM knows what's on your wrist

> Five vision LLMs, 100 Reddit watch photos, no web search: brand is nearly solved, exact references land about six in ten, and watches released after a model's training cutoff stumped every model with a published cutoff.

- Author: Dipkumar Patel
- URL: https://dipkumar.dev/posts/llm/llm-knows-whats-on-your-wrist/
- Published: 2026-11-29
- Tags: llm, vision, benchmark, watches

---

If you’re into watches, you’re probably always looking at what’s on everyone else’s wrist. I like watches, though I’m usually happier looking at Veblen goods than buying them. Give a watch enthusiast a minute and they’ll explain the movement, the brand’s history, and three tiny details on the dial that you and I would never have noticed. By the end of it, I’m looking up a watch I had no intention of buying.

So, I wondered how much of that an LLM could do from a photo. Could it tell me the brand? The exact watch? Could it tell me what’s ticking inside without seeing the back?

TL;DR: the best model got the brand right on 98 of 100 photos, the exact reference on about 6 in 10, and the movement type on 96 of 97. For the three models with a published training cutoff, none got a single reference right on a watch released after that cutoff.

## Collecting 100 watch photos from Reddit

I pulled 100 photos from r/Watches and 18 other watch subreddits. Most are wrist shots, the kind of photo that got me curious in the first place. Ten are handheld and 19 are off the wrist. There are 23 brands, and 35 of the photos are Seikos. If you've spent any time on watch Reddit, that won't surprise you.

<link rel="stylesheet" href="/static/blog_photos/llm-knows-whats-on-your-wrist/figures.css">

<figure class="wv-photo">
  <img src="/static/blog_photos/llm-knows-whats-on-your-wrist/casio-a168.webp" width="960" height="960" alt="A silver Casio A168 digital watch on a wrist, with the Casio name clearly visible above the display." loading="lazy" decoding="async">
  <figcaption>All five models got this Casio A168’s brand and reference right. <a href="https://www.reddit.com/r/Watches/comments/1q959ql/casio_a168wa1yes_first_impressions_this_watch/">Posted by u/ReviewEnvironmental2 in r/Watches</a>.</figcaption>
</figure>

```chart
type: bars
title: What I put in front of the models
subtitle: 100 Reddit photos grouped by watch era
max: 40
rows:
  - {label: Antique, value: 5}
  - {label: Other pre-1990, value: 13}
  - {label: 1990–2019, value: 30}
  - {label: 2020–2025, value: 37}
  - {label: 2026 releases, value: 15, focus: true}
```

I wanted both old and new watches in the set. Some are about a century old and 15 were released this year. Since a recent Reddit post can show a watch that has been around for decades, I tracked when each watch was first announced (or first known to be public), not when it was posted.

<details class="wv-sample">
  <summary><span>See three sample records</span><span class="wv-sample-format">JSON</span></summary>
  <pre><code class="language-json">[
  {
    "labels": {
      "brand": "Casio",
      "model_family": "A168",
      "reference": "A168WA-1",
      "case_width_mm": 36.3,
      "movement_type": "quartz",
      "caliber": "3298"
    },
    "era": "1990–2019",
    "photo_type": "wrist",
    "public_by": "2025"
  },
  {
    "labels": {
      "brand": "Seiko",
      "model_family": "Prospex Speedtimer Solar Chronograph",
      "reference": "SSC963",
      "case_width_mm": 39.0,
      "movement_type": "solar_quartz",
      "caliber": "V192"
    },
    "era": "2026",
    "photo_type": "wrist",
    "public_by": "2026-02-04"
  },
  {
    "labels": {
      "brand": "Cartier",
      "model_family": "Tank Normale",
      "reference": null,
      "case_width_mm": 23.0,
      "movement_type": "manual",
      "caliber": "LeCoultre 168"
    },
    "era": "antique",
    "photo_type": "off-wrist",
    "public_by": "1923"
  }
]</code></pre>
</details>

## How I tested the models

I ran five models through OpenRouter. Each call had the same prompt, one re-encoded image and a 4,096-token output cap. No web search, no tools, and no Reddit title or comments. The model had to give one answer per field, and it was allowed to leave a field blank.

<details class="wv-sample">
  <summary><span>See the prompt</span><span class="wv-sample-format">TEXT</span></summary>
  <pre><code>Identify the watch shown in this wrist photo. Give one best answer per field.
Use null whenever you cannot identify a field with reasonable confidence.
For case_width_mm, give the manufacturer's case diameter or horizontal case width
excluding the crown, not the dial diameter or lug-to-lug length. For caliber, give
the movement model or digital module number. Include the reference separately
from the model family. Return only a JSON object with exactly these keys:
brand, model_family, reference, case_width_mm, movement_type, caliber.
Use strings except for case_width_mm, which must be a number. Movement type
must be automatic, manual, quartz, solar_quartz, spring_drive, or null.</code></pre>
</details>

One small thing: the prompt says “wrist photo” for every image, including the 29 that weren’t on a wrist. It didn't seem to bother any of the models.

There are six fields: brand, model family, exact reference, case width in mm, movement type and caliber. For example, the family is the Seiko Speedtimer and the reference is `SSC963`, which is the code for one specific version. Case width is measured across the case without the crown, and the caliber is the movement model inside.

When scoring, I accepted known aliases and gave case width half a millimeter of slack. I ignored punctuation in reference codes and treated market suffixes as the same watch, so Seiko’s `SRPE43J1` counts as `SRPE43` and Omega’s `2531.80.00` counts as `2531.80`. With calibers I ignored the maker name, so “Valjoux 7750” counts as `7750`.

Family names were harder. Models describe the same family in lots of different ways, so for names that weren't in my alias list I used a small grading workflow: two Claude agents graded each name separately, and a third settled the three cases where they disagreed. A name could be equivalent, broader or different, and only equivalent got credit. “Seamaster Professional 300M” counts for the Seamaster Diver 300M, but just “Prospex” doesn't count for a Prospex Solar Diver.

I scored brand on all 100 photos. For the reference, I had labels for 92 photos, including five that I inferred myself. Blank and invalid responses are counted as misses.

## Results: brand vs. exact reference

```chart
type: bars
title: Can an LLM identify your watch?
sortable: true
subtitle: Share of labeled photos answered correctly, with no web search
scale: percent
series:
  - name: Brand · 100 photos
  - name: Exact reference · 92 photos
    focus: true
rows:
  - {label: GPT-6.2 Astra, values: [98/100, 57/92]}
  - {label: Gemini 4 Hydrogen, values: [81/100, 55/92]}
  - {label: Claude Fable 5.2, values: [95/100, 46/92]}
  - {label: Kimi K3.1 Pro, values: [72/100, 36/92]}
  - {label: GLM 5.3 FlashX, values: [74/100, 24/92]}
```

GPT-6.2 Astra got the brand right on 98 photos and also had the most exact references, 57 out of 92. Gemini 4 Hydrogen was close behind with 55, and the gap stays at two even if I drop the five inferred labels. Gemini was more careful, though: when it gave a reference, it was right 83% of the time, compared to 79% for Astra. Fable answered almost every time but was right on only 52% of the references it gave. The number that surprised me most was the caliber. Astra got it right on 71 of the 82 watches with a label, and I'd have to look up the caliber even for watches I know well.

Gemini got only 39 of 99 family names right, even though it was second on references. In 30 of its 55 correct references, it paired the exact code with a broad family name like “Prospex” or “5 Sports”. Fable did this 25 times and Astra only three times. Since each field is scored separately, a correct code can sit next to a family name that gets no credit. I'd read the family score as a measure of how specific a model likes to be, more than of what it recognized.

I didn't expect the output cap to matter this much. **Gemini got the brand right in 81 of its 83 usable replies.** The other 17 calls hit the 4,096-token limit before returning valid JSON. Kimi lost 26 calls this way and GLM lost 22, while Astra and Fable never hit the limit. I kept those calls in the main chart because I care about how often I actually get a correct answer back. But it means the low brand scores for Kimi and GLM are mostly a result of the cap.

## How often were they right when they answered?

Every model was allowed to leave a field blank, and they used that option very differently. That makes a big difference to how much you can trust a code when you get one.

```chart
type: scatter
title: How often they answered, and how often they were right
subtitle: Exact references on the 92 labeled photos. Further right means a model gave a code more often; higher means its codes were right more often.
x: {label: Gave a reference, scale: percent, min: 60, max: 100}
y: {label: Right when it answered, scale: percent, min: 30, max: 90}
points:
  - {label: Gemini 4 Hydrogen, short: Gemini, x: 66/92, y: 55/66, focus: true, label_pos: left}
  - {label: GPT-6.2 Astra, short: Astra, x: 72/92, y: 57/72, focus: true}
  - {label: Kimi K3.1 Pro, short: Kimi, x: 64/92, y: 36/64}
  - {label: Claude Fable 5.2, short: Fable, x: 89/92, y: 46/89, label_pos: left}
  - {label: GLM 5.3 FlashX, short: GLM, x: 67/92, y: 24/67}
```

Fable gave a reference for almost every photo and was right about half the time, which left 43 wrong codes (tied with GLM for the most). For 22 of those, another model had the right answer. Astra and Gemini skipped the reference on about a quarter of the photos, and when they did answer they were right roughly 80% of the time. If I'm using one of these to look up a watch, a blank answer is useful, because it tells me to go check.

## Movement and caliber

This was the part I was most curious about. The best models had almost no trouble with movement type: Astra got it right on 96 of the 97 labeled watches and Fable on 93. To be fair, the dial often says “Automatic” or “Solar”, so some of this is reading rather than knowing. Caliber is harder, since it's almost never printed on the dial.

```chart
type: bars
title: What they said about the movement
sortable: true
subtitle: Movement type on 97 labeled watches, caliber on 82
scale: percent
series:
  - {name: Movement type, show: fraction}
  - {name: Caliber, show: fraction, focus: true}
rows:
  - {label: GPT-6.2 Astra, values: [96/97, 71/82]}
  - {label: Claude Fable 5.2, values: [93/97, 68/82]}
  - {label: Gemini 4 Hydrogen, values: [79/97, 62/82]}
  - {label: Kimi K3.1 Pro, values: [68/97, 47/82]}
  - {label: GLM 5.3 FlashX, values: [72/97, 35/82]}
```

Astra named the right caliber on 71 of 82 watches, and the models even caught a mistake in my answer key. I had a Hamilton Khaki King labeled as an H-10. Four models said H-40, and Hamilton’s own page agrees with them. The photo also shows a day-date window, which the H-10 doesn’t have. I fixed the label and rescored everything.

## Does voting across models help?

At least one model got the exact reference right on 69 of the 92 labeled photos. Of course, I only know which one because I have the answer key. So, can voting get close to that?

I matched codes the same way as in scoring and started with a simple majority vote, then required four matching answers, and then all five.

```chart
type: stacked
title: When the models agreed, were they right?
subtitle: Each bar represents all 92 labeled photos. The last row is the most careful single model, for comparison.
of: 92
series:
  - {name: Right, focus: true}
  - {name: Wrong, tone: bad}
  - {name: No answer, empty: true}
value: "{pct}% right"
note: "{total} answered · {0} right · {1} wrong"
rows:
  - {label: 3+ matching votes, parts: [45, 6]}
  - {label: 4+ matching votes, parts: [29, 4]}
  - {label: All 5 matched, parts: [16, 2]}
  - {label: Gemini alone, parts: [55, 11]}
```

Voting barely beat the most careful single model. Gemini alone gave 66 references and got 83% of them right. A three-vote majority gave 51 and got 88% right, at five times the number of calls. Requiring more agreement mostly reduced the number of answers. Even when all five gave the same code, 2 out of 18 were wrong. One was a Tissot PRX that all five called the 40 mm version, while the owner said it was the 35 mm. I can't tell the size from that photo either. The other one is the Seiko below.

## When all five models were wrong together

For a pink-dial Seiko Speedtimer, all five models picked the same reference. Three said `SSC813` and two said `SSC813P1` (`P1` is just a market code). The watch is an `SSC963`. Both references share a 39 mm case and a V192 solar movement, and all five got those right. Seiko had published the pink model by February, which is before all three cutoffs I could verify. If I'd only checked the brand and specs, I would have marked all five as correct. [Seiko SSC963](https://www.seikowatches.com/us-en/products/prospex/ssc963) · [Seiko SSC813](https://www.seikowatches.com/us-en/products/prospex/ssc813) · [Dated Seiko announcement](https://shop.seikoboutique.com.ph/blogs/news/prospex-speedtimer-youngtimer-collection-ssc961p1-ssc963p1-ssc965p1)

Something similar happened with one of the oldest watches. The seller identified it as a 1923 Cartier Tank Normale. All five models recognized the Cartier, and all five called it a Tank Louis Cartier. I could easily make that mistake myself, but it's interesting that all five made the same one.

<div class="wv-photo-pair">
  <figure class="wv-photo">
    <img src="/static/blog_photos/llm-knows-whats-on-your-wrist/seiko-speedtimer-ssc963.webp" width="810" height="1080" alt="A Seiko Speedtimer on a wrist, with a pale pink dial, black subdials, and a steel bracelet." loading="lazy" decoding="async">
    <figcaption><strong>Seiko Speedtimer SSC963.</strong> It’s easy to miss the pink in this light. <a href="https://www.reddit.com/r/relogios/comments/1w8xbn4/speedtimer_rosa/">Posted by u/4grb11 in r/relogios</a>.</figcaption>
  </figure>
  <figure class="wv-photo">
    <img src="/static/blog_photos/llm-knows-whats-on-your-wrist/cartier-tank-normale.webp" width="720" height="1080" alt="A rectangular gold Cartier with a white Roman numeral dial and a brown leather strap, laid diagonally across denim." loading="lazy" decoding="async">
    <figcaption><strong>Cartier Tank Normale, dated 1923 by the seller.</strong> All five called it a Tank Louis Cartier. <a href="https://www.reddit.com/r/Watchexchange/comments/1rlv3cj/wts_cartier_tank_normale_new_york_from_1923/">Posted by u/SteelCityVintage in r/Watchexchange</a>.</figcaption>
  </figure>
</div>

## Case size from a photo

You can't really tell the size of a watch from a photo, and several of the shared misses came down to size. All five models called a 35 mm Tissot PRX the 40 mm version, four called Tudor’s new 39 mm Black Bay Chrono the older 41 mm one, and three called a 39 mm Longines Zulu Time the 42 mm one. In each case the dial matched, and the models went with the more common size.

When they did give a case width, the better models were usually close. Gemini was within half a millimeter on 71 of the 73 widths it gave, and Astra on 77 of 85.

## Misses by brand

Seiko had the most missed references for every model, but it's also the biggest group, and 10 of the 35 Seiko photos are 2026 releases. Astra recognized the brand on all 35 Seikos and missed the exact reference on 15. If I leave out the 2026 releases, Astra missed only 5 of the remaining 25 and Gemini missed 7. Among the smaller brands, Fable and GLM missed all five Tudors, while every model got at least five of the seven Casios right.

```chart
type: dots
title: Exact-reference misses by brand
subtitle: Share of each brand's labeled photos where a model missed the exact reference, including blanks and invalid replies. Six brands with at least five labeled photos.
tone: gradient
verb: missed
axis_label: Further right means more misses →
series:
  - {name: GPT-6.2 Astra, short: A, icon: /static/logos/openai.svg}
  - {name: Gemini 4 Hydrogen, short: G, icon: /static/logos/googlegemini.svg}
  - {name: Claude Fable 5.2, short: F, icon: /static/logos/claude.svg}
  - {name: Kimi K3.1 Pro, short: K, icon: /static/logos/kimi.svg}
  - {name: GLM 5.3 FlashX, short: GL, icon: /static/logos/zai.svg}
rows:
  - {label: Seiko, of: 35, values: [15, 17, 18, 25, 29]}
  - {label: Citizen, of: 9, values: [2, 2, 4, 6, 6]}
  - {label: Omega, of: 7, values: [3, 2, 4, 4, 5]}
  - {label: Casio, of: 7, values: [2, 1, 1, 1, 2]}
  - {label: Rolex, of: 5, values: [0, 1, 2, 3, 3]}
  - {label: Tudor, of: 5, values: [2, 3, 5, 4, 5]}
```

On brand names alone, only 7 of the 500 calls were marked wrong, and all 7 came from three photos. On one of them, three models said some version of “Omega × Swatch” for a MoonSwatch that I'd labeled Swatch. Honestly, both names are on that watch, so I'd give them that one. [Swatch’s MoonSwatch collection](https://www.swatch.com/en-us/bioceramic-moonswatch-collection.html)

## Accuracy by watch era

I also wanted to see how accuracy changes with the age of the watch. I don't have an exact release year for every watch, so I grouped them by era instead. The five antiques have no documented references, so they aren't in this chart.

```chart
type: line
title: Exact-reference accuracy by watch era
subtitle: Share of labeled photos where the model gave the right reference. The shaded 2026 section is mostly after the models’ training cutoffs.
y: {label: Right reference, scale: percent, min: 0, max: 100}
x:
  - {label: Before 1990, note: 10 photos}
  - {label: 1990–2019, note: 30 photos}
  - {label: 2020–2025, note: 37 photos}
  - {label: "2026", note: 15 photos, highlight: true}
series:
  - {name: GPT-6.2 Astra, color: "#10a37f", icon: /static/logos/openai.svg, values: [4/10, 23/30, 28/37, 2/15]}
  - {name: Gemini 4 Hydrogen, color: "#4285f4", icon: /static/logos/googlegemini.svg, values: [4/10, 23/30, 28/37, 0/15]}
  - {name: Claude Fable 5.2, color: "#d97757", icon: /static/logos/claude.svg, values: [4/10, 16/30, 26/37, 0/15]}
  - {name: Kimi K3.1 Pro, color: "#6b7280", icon: /static/logos/kimi.svg, values: [4/10, 19/30, 13/37, 0/15]}
  - {name: GLM 5.3 FlashX, color: "#a855f7", icon: /static/logos/zai.svg, values: [4/10, 13/30, 7/37, 0/15]}
```

Funny enough, every model got exactly 4 of the 10 vintage references right. The best results are on watches from 1990 to 2025, where Astra and Gemini both get about three in four. Kimi and GLM drop on the 2020–2025 watches. For GLM that's mostly wrong guesses (20 of 37), not the token cap. For 2026 releases, accuracy drops to almost zero for every model, which I look at in the next section.

## Watches released after the training cutoff

I could verify the published knowledge cutoff for three of the models: March 2026 for Gemini, May 18 for Astra, and June for Fable. For each model, I compared watches known to be public before its cutoff with watches first announced after it, and left out watches with uncertain dates or dates that overlap the cutoff. [Google](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/4-hydrogen) · [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.2-astra) · [Anthropic](https://platform.claude.com/docs/en/models/fable-5-2/overview)

```chart
type: bars
title: Exact references before and after the cutoff
subtitle: Correct answers out of labeled photos in each group
scale: percent
series:
  - {name: Before cutoff, show: fraction}
  - {name: After cutoff, show: fraction, focus: true}
rows:
  - {label: GPT-6.2 Astra, values: [57/83, 0/8]}
  - {label: Gemini 4 Hydrogen, values: [55/80, 0/10]}
  - {label: Claude Fable 5.2, values: [46/83, 0/6]}
```

I expected a drop, but how each model got to zero was more interesting. Astra left all eight references blank. Fable guessed wrong on five and left one blank. For Gemini, five of the ten responses weren't valid JSON, four left the reference blank and one was a wrong guess.

These are small groups, and several of the watches come from the same Seiko launch. A cutoff date is also a rough way to guess what a model saw during training. Still, on this set I'd much rather get Astra's blank answer than a made-up reference code that I'd spend ten minutes looking up.

## Cost and speed

OpenRouter billed **$9.32 for the 500 image calls** used in these results, a little under two cents per call on average. Astra had the most correct references and cost $1.90 for 100 calls, and Gemini cost $1.82, so both work out to about 3.3 cents per correct reference. GLM cost only $0.26 and got 24 references right, about a cent each.

```chart
type: bars
title: What 100 photos cost by model
subtitle: Recorded OpenRouter inference charges in USD
prefix: $
decimals: 2
max: 3
ticks: 3
rows:
  - {label: GLM 5.3 FlashX, value: 0.26}
  - {label: Gemini 4 Hydrogen, value: 1.82}
  - {label: GPT-6.2 Astra, value: 1.90}
  - {label: Kimi K3.1 Pro, value: 2.47}
  - {label: Claude Fable 5.2, value: 2.87}
```

Speed varied just as much. Astra and Fable took a median of 6 to 7 seconds per answer and used a few hundred output tokens. Gemini and Kimi spent around 2,000 tokens reasoning before answering, took 13 to 15 seconds, and sometimes ran out of tokens completely.

```chart
type: bars
title: How much they wrote per photo
subtitle: Mean output tokens, including reasoning, with a 4,096-token cap
max: 3000
ticks: 3
rows:
  - {label: GPT-6.2 Astra, value: 207}
  - {label: Claude Fable 5.2, value: 459}
  - {label: GLM 5.3 FlashX, value: 1777}
  - {label: Gemini 4 Hydrogen, value: 2178}
  - {label: Kimi K3.1 Pro, value: 2377}
```

## Conclusion

So, would I use one of these? For a first guess at a watch I spotted, yes. If I were buying it, I'd still check the reference on the case back or with the manufacturer.

There are a few things I'd like to try next. First, I'd cover the brand name and dial text, run the same photos again, and see how much the models can tell from the design alone. That's the version of the game I'd want to play too. I'd also rerun the 65 calls that hit the cap with a bigger budget, to see how much of the gap between models was just the token limit. Last, I'd give the models web search, to see if looking up a code helps with watches released after their cutoff.
