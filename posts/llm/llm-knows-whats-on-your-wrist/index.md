# LLM knows what's on your wrist

> Five vision LLMs, 100 Reddit watch photos, no web search: brand is nearly solved, exact references land about six in ten, and watches released after a model's training cutoff stumped every model with a published cutoff.

- Author: Dipkumar Patel
- URL: https://dipkumar.dev/posts/llm/llm-knows-whats-on-your-wrist/
- Published: 2026-11-29
- Tags: llm, vision, benchmark, watches

---

If you’re into watches, you’re probably always looking at what’s on everyone else’s wrist. I like watches, though I’m usually happier looking at Veblen goods than buying them. Give a watch enthusiast a minute and they’ll explain the movement, the brand’s history, and three tiny details on the dial that you and I would never have noticed. By the end of it, I’m looking up a watch I had no intention of buying.

So, I wondered how much of that an LLM could do from a photo. Could it tell me the brand? The exact watch? Could it tell me what’s ticking inside without seeing the back?

Short version: the best model got the brand right 98 times out of 100, named the exact reference about six times in ten, and got the movement type right on 96 of 97 watches. Three models have a published training cutoff, and none of them got a single reference right on a watch released after it.

## 100 watches from Reddit

I pulled 100 photos from r/Watches and 18 other watch communities on Reddit. Most were wrist shots, the kind of picture that made me want to try this in the first place. Ten were handheld and 19 were off the wrist. There were 23 brands, though I ended up with 35 Seikos. If you spend enough time looking at watches on Reddit, that probably sounds familiar.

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

I wanted both ends of the timeline. Some of the watches were a century old. Fifteen came out this year. A recent Reddit post can show a watch that’s been around for decades, so I tracked when the watch itself was first announced or already known to be public.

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

## One photo, six answers

I ran five models through OpenRouter. Every model got the same prompt, one re-encoded image per call, and a 4,096-token output cap. No web search, tools, Reddit title, or comments. The model had to give one answer per field and could leave a field blank.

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

The prompt says “wrist photo” for every image, including the 29 that weren’t on a wrist. None of the models seemed to mind.

The six fields were brand, model family, exact reference, case width in millimeters, movement type, and caliber. Think of the family as Seiko Speedtimer and the reference as `SSC963`, the code for a specific version. Case width is the width of the whole case, excluding the crown. The caliber is the model of the movement inside.

I accepted known aliases and gave case width half a millimeter of tolerance. For references, I ignored punctuation and treated market suffixes as the same watch, so Seiko’s `SRPE43J1` counts as `SRPE43`, and Omega’s `2531.80.00` counts as `2531.80`. For calibers, I ignored maker names, so “Valjoux 7750” counts as `7750`. Family names were the messy part. For names that missed my alias list, I set up a small grading workflow. Two Claude agents graded each name on their own, and a third broke the tie on the three they disagreed on. A name was either equivalent, broader or different, and only “equivalent” earned credit. So “Seamaster Professional 300M” counted for the Seamaster Diver 300M, but “Prospex” on its own didn’t count for a Prospex Solar Diver. The reference still had to match an accepted code.

I scored brand on all 100 photos and had usable reference labels for 92, including five I inferred. Blanks and invalid responses stayed in the denominator.

## Knowing the brand is the easy part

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

GPT-6.2 Astra got 98 brands right and also led on exact references, with 57 out of 92. Gemini 4 Hydrogen was two behind at 55. Removing the five inferred labels kept that same two-watch gap. Gemini was the more careful of the two, though. When it gave a reference, it was right 83% of the time, against 79% for Astra. Fable answered almost every time and was right on only 52% of the references it gave. Astra got the caliber right on 71 of the 82 watches with a label. That was the number I had to look at twice. I’d have to look up the caliber on watches I already know.

Gemini got only 39 of 99 family names right, even though it was second on references. In 30 of its 55 correct references, it gave the exact code next to a family name as broad as “Prospex” or “5 Sports”. Fable did the same thing 25 times. Astra did it three times. I scored each field on its own, so a correct code could sit right next to a family name that didn’t earn credit. So the family score says more about how specific a model likes to be than about what it actually recognized.

One thing I didn’t expect to matter this much was the output cap. **Gemini got the brand right in 81 of its 83 usable replies.** Its other 17 calls hit the 4,096-token limit without producing usable JSON. Kimi lost 26 calls that way and GLM lost 22. Astra and Fable never hit the limit. I kept those calls in the main chart because I wanted to know how often I’d actually get a correct answer back. So for Kimi and GLM, the low brand scores are mostly the cap talking, not what they knew.

## Knowing when to stay quiet

The prompt let every model leave a field blank, and they used that very differently. It turned out to matter a lot for how much I could trust a code when one came back.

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

Fable gave a reference for almost every photo and was right on about half of them. That left 43 wrong codes, the most of any model alongside GLM. On 22 of those, another model had the right answer. Astra and Gemini gave no reference for about a quarter of the photos, and the codes they did give were right roughly four times in five. If I were using one of these to look up a watch, the blank answer is the useful one. It tells me to go check.

## What’s ticking inside

This was the question I cared about most going in. Movement type turned out to be almost free for the best models, which surprised me. Astra got it right on 96 of the 97 watches with a label, and Fable got 93. The dial often says “Automatic” or “Solar”, so that part may be reading as much as knowing. The caliber is a different story, because it’s almost never printed on the dial.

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

Astra named the right caliber on 71 of 82 watches. One of those caught a mistake in my own answer key. I had a Hamilton Khaki King down as an H-10. Four models said H-40, and when I checked, Hamilton’s own page agreed with them. The photo even shows a day-date window, which the H-10 doesn’t have. I fixed the label and rescored everything.

## What if I asked all five?

At least one model got the exact reference right on 69 of the 92 photos with a label. I had the answer key to tell me which one. Could I get anywhere close by counting votes?

I matched codes the same way as in scoring and started with a majority vote. Then I raised the bar to four matching answers, and finally to all five.

```chart
type: stacked
title: When the models agreed, were they right?
subtitle: Each bar represents all 92 labeled photos. The last row is the most careful single model, for comparison.
of: 92
series:
  - {name: Right, focus: true}
  - {name: Wrong}
  - {name: No answer, empty: true}
value: "{pct}% right"
note: "{total} answered · {0} right · {1} wrong"
rows:
  - {label: 3+ matching votes, parts: [45, 6]}
  - {label: 4+ matching votes, parts: [29, 4]}
  - {label: All 5 matched, parts: [16, 2]}
  - {label: Gemini alone, parts: [55, 11]}
```

Honestly, voting barely beat the most careful single model. Gemini on its own gave 66 references and got 83% of them right. A three-vote majority gave 51 and got 88% right, for five times the calls. Asking for more agreement mostly cost me answers. Even with all five giving the same code, two out of 18 were wrong. One was a Tissot PRX that all five called the 40 mm version, when the owner said it was the 35 mm. I can’t tell the size from that photo either. The other was this Seiko.

## The same wrong answer, five times

All five models picked the same Seiko Speedtimer reference for a pink dial. Three said `SSC813` and two said `SSC813P1`, where `P1` is only a market code. The watch was an `SSC963`. The two references share a 39 mm case and a V192 solar movement, which all five got right. Seiko had documented the pink model by February, before all three published cutoffs I could verify. If I’d checked only the brand and specs, I’d have thought all five nailed it. [Seiko SSC963](https://www.seikowatches.com/us-en/products/prospex/ssc963) · [Seiko SSC813](https://www.seikowatches.com/us-en/products/prospex/ssc813) · [Dated Seiko announcement](https://shop.seikoboutique.com.ph/blogs/news/prospex-speedtimer-youngtimer-collection-ssc961p1-ssc963p1-ssc965p1)

The oldest watches had their own version of this. The seller identified one as a 1923 Cartier Tank Normale. All five saw a Cartier, and all five said Tank Louis Cartier. I can imagine making that mistake myself. Seeing five models make it together is the part I keep coming back to.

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

## Size is the blind spot

A photo can’t really tell you how big a watch is, and several of the shared misses came down to size. All five models called a 35 mm Tissot PRX the 40 mm version. Four called Tudor’s new 39 mm Black Bay Chrono the older 41 mm one. Three called a 39 mm Longines Zulu Time the 42 mm one. In each case the dial matched, and the models picked the more common size.

When they did give a case width, the better models were usually close. Gemini was within half a millimeter on 71 of the 73 widths it gave. Astra was within half a millimeter on 77 of 85.

## Which brands tripped them up?

Seiko accounted for the most missed references for every model, but it was also my biggest group, and ten of its 35 photos were 2026 releases. Astra recognized the brand on all 35 Seikos and missed the exact reference on 15. Leave out the 2026 releases and Astra missed only five of the other 25, and Gemini seven. On the smaller batches, Fable and GLM missed all five Tudors. Every model got at least five of the seven Casios right.

```chart
type: matrix
title: Exact-reference misses by brand
subtitle: Six brands with at least five labeled photos. Cells show misses out of labeled photos, including blanks and invalid replies. Darker cells mean a higher miss rate.
corner: Brand
verb: missed
columns: [Astra, Gemini, Fable, Kimi, GLM]
rows:
  - {label: Seiko, of: 35, values: [15, 17, 18, 25, 29]}
  - {label: Citizen, of: 9, values: [2, 2, 4, 6, 6]}
  - {label: Omega, of: 7, values: [3, 2, 4, 4, 5]}
  - {label: Casio, of: 7, values: [2, 1, 1, 1, 2]}
  - {label: Rolex, of: 5, values: [0, 1, 2, 3, 3]}
  - {label: Tudor, of: 5, values: [2, 3, 5, 4, 5]}
```

When I looked just at the brand names, only seven of the 500 calls gave a name that the scorer marked wrong. All seven came from three photos. On one of those, three models said some version of “Omega × Swatch” for a MoonSwatch I’d labeled Swatch. Both names belong on that watch. I’d give them that one if we were doing this over coffee. [Swatch’s MoonSwatch collection](https://www.swatch.com/en-us/bioceramic-moonswatch-collection.html)

## What about brand-new watches?

I could verify three published knowledge cutoffs. Gemini’s was March 2026, Astra’s was May 18, and Fable’s was June. I compared each model’s results on watches known to be public before its cutoff with watches first announced after it. Cases with uncertain dates or dates that overlapped the cutoff stayed out of the comparison. [Google](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/4-hydrogen) · [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.2-astra) · [Anthropic](https://platform.claude.com/docs/en/models/fable-5-2/overview)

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

I expected a drop. The way they got to zero was more interesting. Astra left all eight references blank. Fable guessed five wrong and left one blank. Five of Gemini’s ten responses didn’t yield valid JSON, four left the reference blank, and one guessed wrong.

Those are small groups, and several of the watches came from the same Seiko launch. A cutoff is also a pretty blunt instrument for figuring out what a model saw during training. On this particular set, though, I’d take Astra’s blank answer over a reference code I’d spend ten minutes looking up.

## What it cost

OpenRouter billed **$9.32 for the 500 image calls** that went into these results. That’s a little under two cents per call on average. The model choice mattered far more than I expected. Astra had the most correct references and cost $1.90 for its 100 calls, and Gemini cost $1.82. That works out to about 3.3 cents per correct reference for both. GLM cost just $0.26 and got 24 references right, about a cent each.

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

The time per answer varied just as much. Astra and Fable took a median of 6 to 7 seconds per answer and used a few hundred output tokens. Gemini and Kimi spent around 2,000 tokens reasoning before they answered, took 13 to 15 seconds, and sometimes ran out of room entirely.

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

So, would I use one of these? To start looking up a watch I spotted, sure. If I were buying it, I’d still check the reference on the case back or with the manufacturer. There are a few things I’d like to try next. First, cover up the brand and lettering on the dial, run the same photos again, and see how much the models can tell from the watch itself. That’s the version of the game I’d want to play too. I’d also rerun the 65 calls that hit the cap with more room, to see how much of the gap between models was just budget. And I’d give the models web search, to see whether looking a code up closes the gap on watches released after their cutoff.
