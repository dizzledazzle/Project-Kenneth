# The Mountain Keeper — how the comic was made

A method write-up for the first four chapters of *The Mountain Keeper — To Find A Friend* by Ken Vater, turned into a hand-drawn-style, six-panel comic by Daz with AI assistance, December 2026.

![Chapter 1, page 1 — Sage frozen in his chair, the red ring the only colour](method-images/chapter-1-page-1.jpg)

*Chapter 1, page 1. Six panels, every word Ken's, lettering pasted over wordless art.*

## The idea

Ken Vater, aged 80, wrote the story. The aim was to turn it into a comic that looks hand-drawn — black-and-white graphite pencil and ink, dense cross-hatching, old storybook engraving feel on aged paper — while keeping **every word of the book exactly as written**.

That word-for-word rule drives everything else. Nothing is cut, paraphrased, reordered or "adapted for comics". Every sentence appears once, in order, with Ken's original spellings kept (for example "Weasle", "speel", "taught" where the book says taught). If a panel has a lot of text, the answer is more pages, never smaller lettering or trimmed prose.

## What was produced

| Chapter | Words | Panels | Pages | Finished |
| --- | ---: | ---: | ---: | --- |
| One | 3,630 | 109 | 19 | 13 Dec 2026 |
| Two | 3,202 | 96 | 16 | 14 Dec 2026 |
| Three | 4,112 | 117 | 20 | 14 Dec 2026 |
| Four | 8,193 | 244 | 41 | 14–15 Dec 2026 |
| **Total** | **19,137** | **566** | **96** | |

The full manuscript is about 110,000 words across 29 chapters, so at this density the whole book would run to roughly 580 pages. Chapters One to Four are a first instalment, packaged three ways:

- **Archive zip** — all 96 finished pages at full quality, organised by chapter (253 MB).
- **Combined PDF** — all 96 pages in one sendable file (24 MB), lettering checked readable.
- **EPUB** — the same pages for a tablet or e-reader, with a contents page linking to each chapter (24 MB).

![Chapter 1, page 2 — Weasle and the looking glass](method-images/chapter-1-page-2.jpg)

*Chapter 1, page 2: Weasle arrives, and dialogue starts mixing with narration in the same panels.*

![Chapter 3, page 5 — Weasle, Clench, Derno and Nomb](method-images/chapter-3-page-5-wider-cast.jpg)

*Chapter 3, page 5: the wider cast — Weasle, Clench, Derno and Nomb — all held to their character locks, dialogue in white bubbles, narration in cream captions.*

## The method, step by step

![Workflow diagram: manuscript to packaged comic in nine steps](method-images/workflow.png)

*The whole pipeline. The two verification steps (3 and 8) are what make word-for-word safe.*

### 1. Split the text before drawing anything

Each chapter was split into numbered panel chunks first, before any art was generated. Each panel carries one clear moment to draw, and its exact text is stored separately from the art description, marked as dialogue or narration.

The panel chunks were then reassembled in order and compared against the source chapter. If concatenating every panel's text didn't reproduce the chapter exactly, the split was fixed before drawing started. This is the single most important check in the whole process: it proves nothing was lost, duplicated or reordered while there is still nothing expensive to redo.

An excerpt from the Chapter 1 breakdown shows the format — panel number, word count, lettering type, the exact text to paste, and the art direction kept separate from it:

```markdown
### Panel 1  (41 words)
**Lettering:** Narration — caption box(es)

**Text — paste exactly:**

> An old man sits on what once must have been an extremely expensive and
> ornate chair. He is somehow frozen in time and must have been like this
> for a very long time, as he was covered in cobwebs and dust.

**Art:** Sage in his ornate cobwebbed chair, ruby ring glowing, in the vast
gloomy great hall, flagstone floor, guttering candles. ... Black-and-white
pencil and ink, cross-hatching, storybook style. NO text, letters, captions
or speech bubbles in the artwork.

### Panel 7  (34 words)
**Lettering:** Mixed — dialogue in speech bubble(s), narration in caption
box(es), in the order shown

**Text — paste exactly:**

> Just then, a small creature came skitting across the floor and was
> making for the table.
>
> “Weasle” the man suddenly spoke, so he wasn’t dead then.
>
> “Oh, please don’t call me that” Weasle replied.
```

### 2. Lock the characters and the standing rules

Image generators drift. A character described only by name changes age, build and species between panels. So each recurring character got a written "lock" — age, build, hair, clothing — repeated in full in every panel prompt:

- **Sage** — very old, tall and thin, long white hair and beard, angular nose, skull cap, moth-eaten ornate gown. His large ruby ring is **always red and faintly glowing** whenever his hand is visible, and there is only ever one ring. That red ring is the single spot of colour in the book, apart from colours the story itself calls for.
- **Weasle** — a small, slender weasel with a long body and tail, beady eyes and expressive paws, who stands upright to talk.
- **Nomb** — a young adult woman, fair, long auburn ponytail/plait, wearing a boys' tunic, trousers and boots. (Early panels made her look like a child; the lock was tightened to "adult" and those panels regenerated.)
- **Clench** — a small, stocky human man with long scruffy grey hair and beard, rag clothes tied with string. (Early panels turned him into a creature or troll; same fix.)
- **Derno** — tall and lean, dark topknot, long travelling coat and scarf, clean-shaven, deadpan.

The style was locked the same way: the same reference images (an existing wordless six-panel page and the cover), the same prompt skeleton, and only the scene changing from panel to panel.

### 3. Generate wordless art — never let the generator write

Every panel was generated **without any text in the image**: no captions, no speech bubbles, no signs, no labels, no writing on books, papers or maps. Image generators garble exact wording and invent gibberish text on any surface that looks like it should have writing on it, so each prompt explicitly demanded blank books and papers, or books shown from behind.

Two more prompt rules came from early failures:

- **Compose for the lettering.** Text-heavy panels need their faces, hands (especially Sage's ring hand) and small characters kept in the upper part of the frame, because captions will cover the bottom. Planning that in the prompt is far cheaper than discovering a hidden face after layout.
- **State exact counts.** "Exactly two mugs on the table", "one red ring on one hand and none elsewhere". Generators duplicate props and spread a signature colour onto fingertips and second rings unless the count is explicit.

![Wordless panel art beside the same panel lettered](method-images/wordless-vs-lettered.jpg)

*Panel 1 before and after: generated art with no writing anywhere in it, then the exact manuscript text pasted in as a caption. The ring stays red, the face and hand stay clear of the lettering.*

### 4. Inspect every panel, regenerate only the flawed ones

Every panel was checked before layout against the character locks and stated counts: right age and species, named characters and props clearly visible, heads and hands not cropped, no blank band left for lettering, no readable or pseudo-writing anywhere.

Flawed panels were regenerated individually with the specific flaw named in the new prompt — "Weasle is missing", "two rings", "Clench looks like a troll", "the chair must be collapsed", "exactly two basins". Whole pages were never redone for one bad panel. When the image tool refused a handful of Chapter Four panels (ladder and map scenes), the action was reframed to a safer visual equivalent that kept the same story beat and the exact lettering, and the reframing was noted among the remaining flaws.

Known flaw classes from earlier pages were fed back into later prompts as explicit constraints, so mistakes got prevented rather than only caught.

### 5. Letter by pasting the exact text

Lettering was added afterwards, programmatically, from the numbered panel list — never typed from memory and never shortened to fit:

- Dialogue goes in white rounded speech bubbles.
- Narration goes in cream rectangular caption boxes, stacked at the bottom of the panel in reading order.
- Pages are A4-ish (2480 × 3508) on a cream background, titled "The Mountain Keeper" with chapter and page number, panels in a 2 × 3 grid.
- A script verified that the lettering segments for each page concatenate exactly to the breakdown text before the page was rendered.

If text wouldn't fit legibly, the fix was a bigger page area or an extra page — never shrinking the lettering below a comfortable reading size.

### 6. Verify finished pages, name the flaws honestly

Every finished page was checked, not just a sample: lettering wording, order and panel count against the panel list, and a visual pass for faces, hands or small subjects hidden under bubbles and captions, the ring red and single, Weasle visible, no text overflow.

Remaining minor flaws were reported rather than hidden: lettering covers lower bodies in some text-heavy panels, the ring is small in a few panels, Nomb's age and hair shade vary slightly, Clench sometimes looks headscarfed or trollish, and there are faint scribble-like markings on some books (never readable words).

### 7. Package for the reader

Finished chapters were delivered at full quality (page JPGs, per-chapter PDFs and zips) plus a compressed sendable PDF, because the full-quality files are too large to email. The four-chapter bundle added an EPUB with title, author, cover page and chapter contents, validated for structure before delivery. A page of each compressed version was checked for readable lettering and the red ring.

## Style exploration

Alongside Chapter Four, the same scene (Weasle seeing himself in the looking glass) was rendered in eight hand-drawn styles for a fair comparison: pencil cross-hatching (the style used), ink wash, woodcut, ink and watercolour, charcoal, scratchboard, Art Nouveau and manga ink. The comic itself stayed in pencil cross-hatching.

| | |
| --- | --- |
| ![Pencil cross-hatching](method-images/style-1-pencil-crosshatching.jpg)<br>*1. Pencil cross-hatching — the style used* | ![Ink wash](method-images/style-2-ink-wash.jpg)<br>*2. Ink wash* |
| ![Woodcut](method-images/style-3-woodcut.jpg)<br>*3. Woodcut* | ![Ink and watercolour](method-images/style-4-ink-and-watercolour.jpg)<br>*4. Ink and watercolour* |
| ![Charcoal](method-images/style-5-charcoal.jpg)<br>*5. Charcoal* | ![Scratchboard](method-images/style-6-scratchboard.jpg)<br>*6. Scratchboard* |
| ![Art Nouveau](method-images/style-7-art-nouveau.jpg)<br>*7. Art Nouveau* | ![Manga ink](method-images/style-8-manga-ink.jpg)<br>*8. Manga ink* |

*The eight style samples. The first four are a Sage and Weasle scene; the last four are the same looking-glass scene in each style, so the comparison is fair.*

## Lessons worth keeping

1. **Confirm the text rule first.** Verbatim versus adapted changes the whole plan — page count, panel density, lettering. Ask before splitting, never assume.
2. **Verify the split before drawing.** Reassembling panel text against the source catches losses while they are free to fix.
3. **Text never goes through the image generator.** Wordless art plus pasted lettering is what makes word-for-word possible.
4. **Character locks beat character names.** Full descriptions in every prompt; tighten the lock when drift appears.
5. **Compose for the lettering and state exact counts** in the prompt, not after layout.
6. **Inspect everything, regenerate surgically**, and feed flaw classes back into later prompts.
7. **Report flaws honestly** and deliver a sendable copy alongside the full-quality archive.
8. **Budget for it.** Heavy chapter runs are expensive in AI allowance; a chapter the size of Chapter Four (244 panels) is a big run, and that cost should be flagged before starting the next one.

## Status

Chapters One to Four complete: 96 pages, 566 panels, 19,137 words, word for word. Chapter Five (about 2,700 words) not yet started. The manuscript's chapter headings for Chapters 18–19 were not found in the initial extraction and need investigating before those sections are split.


---

# Beginner SOP: Turn a prose chapter into a word-for-word illustrated comic

## Overview

This procedure converts a prose chapter into a hand-drawn-style, six-panel comic while preserving the author's wording, spelling, sentence order, and complete text. Artwork is generated without lettering, then checked, lettered separately, verified, and packaged for readers.

## Prerequisites, tools, and access

Before starting, make sure you have:

- **Source manuscript**
  - The original chapter text in a copyable digital format.
  - Permission to use and reproduce the manuscript and its illustrations, where applicable.
  - A confirmed decision from the author or project owner that the comic must be verbatim or may be adapted. This workflow assumes **verbatim**.
- **AI image-generation access**
  - An image generator that can create sequential illustrations from detailed prompts.
  - The approved character reference images, cover, and wordless sample comic page.
  - Sufficient generation allowance for the chapter. Large chapters can require hundreds of panels and substantial AI usage.
- **Text and file tools**
  - A text editor or document tool for chapter breakdowns and prompts.
  - A script or programmatic workflow to place exact text into panels and verify lettering.
  - Image viewing/editing tools to inspect and arrange generated artwork.
  - PDF and EPUB creation/validation tools for final packaging.
- **Project conventions**
  - The approved comic style: graphite pencil and ink, dense cross-hatching, old storybook engraving feel on aged paper.
  - The page layout: A4-ish pages (2480 × 3508 pixels), cream background, title/chapter/page header, and a 2 × 3 panel grid.
  - Lettering conventions: dialogue in white rounded speech bubbles; narration in cream rectangular caption boxes.
  - A consistent naming and storage scheme for panel art, pages, chapter PDFs, and archives.

[Screenshot: Project folder showing the manuscript, panel breakdown, reference images, generated art, finished pages, and exports]

## Procedure

### 1. Confirm the text and visual rules

- Confirm whether the comic must preserve every word exactly or may be adapted.
- For this SOP, retain every sentence once, in the original order, with original spellings and punctuation.
- Do not cut, paraphrase, reorder, or rewrite text to make it fit a panel.
- Agree on the art style, page size, panel grid, and dialogue/narration treatment before production.

[Screenshot: Written project rules showing verbatim text and approved comic style]

### 2. Split the chapter into numbered panel chunks

- Divide the chapter into sequentially numbered panels before generating any artwork.
- Give each panel one clear visual moment to illustrate.
- Store the exact text separately from the art direction.
- Mark each text segment as narration, dialogue, or mixed lettering.
- Record each panel's word count and the exact text to paste during lettering.
- Write concise art direction describing the scene, characters, setting, and action.

[Screenshot: Panel breakdown document showing panel number, word count, lettering type, exact text, and art direction]

### 3. Verify the panel breakdown against the source

- Concatenate all panel text in numerical order.
- Compare the reconstructed text with the original chapter.
- Correct any missing, duplicated, altered, or out-of-order text before generating art.
- Do not proceed until the panel breakdown reproduces the source chapter exactly.

[Screenshot: Text comparison or verification script showing a successful exact-match result]

### 4. Create and apply character and style locks

- Write a full visual description for every recurring character, including age, build, species, hair, clothing, and distinctive features.
- Repeat the complete relevant character description in every panel prompt; do not rely on a character's name alone.
- Keep signature details consistent, including the number, colour, and appearance of important props.
- Use the same approved reference images and prompt structure across the chapter.
- When a character drifts in appearance, tighten the written lock and use it in future prompts.

[Screenshot: Character reference sheet and example prompt with character lock]

### 5. Generate artwork without lettering

- Generate each panel as wordless artwork; never ask the image generator to write manuscript text.
- Explicitly prohibit text, letters, captions, speech bubbles, signs, labels, and writing on books, papers, or maps.
- Ask for blank pages or books shown from behind when written surfaces appear in a scene.
- Compose the scene with the faces, hands, important props, and small characters positioned where later lettering will not hide them.
- State exact object counts and distinctive details in the prompt, such as “exactly two mugs” or “one red ring and no others.”
- Keep the approved style and character locks unchanged, varying only the scene-specific direction.

[Screenshot: Example wordless panel prompt and generated artwork with no writing]

### 6. Inspect each panel and correct defects

- Check every generated panel against its art direction and character locks.
- Confirm that the correct characters, objects, and actions are present.
- Check character age, species, build, clothing, and signature details.
- Check that heads, hands, faces, and important small subjects are not cropped.
- Reject panels containing readable or pseudo-writing, unintended colours, duplicated props, or major visual errors.
- Regenerate only the flawed panel, describing the specific defect and correction in the revised prompt.
- If the image generator refuses a scene, reframe it to a safe visual equivalent that preserves the story beat; record the change as a deviation.
- Add recurring defect types to later prompts as preventive constraints.

[Screenshot: Panel review checklist with a rejected panel and its corrected replacement]

### 7. Add lettering from the verified text

- Use the numbered panel breakdown as the lettering source; never retype text from memory.
- Place dialogue in white rounded speech bubbles.
- Place narration in cream rectangular caption boxes.
- Preserve the order of narration and dialogue exactly as shown in the panel breakdown.
- Use the agreed page size, cream background, title, chapter/page numbering, and 2 × 3 panel grid.
- Run a text check to confirm that each page's lettering segments concatenate to the corresponding breakdown text.
- If text does not fit legibly, increase the available lettering area or add a page; do not remove words or shrink lettering below a comfortable reading size.

[Screenshot: Finished page layout showing speech bubbles, narration captions, and page numbering]

### 8. Verify every finished page

- Check every page, not just a sample.
- Compare wording, spelling, punctuation, order, and panel count with the verified breakdown.
- Confirm that no text is missing, duplicated, overflowing, or hidden.
- Inspect the artwork for faces, hands, characters, or props covered by lettering.
- Recheck recurring character details, important prop counts, and signature colour.
- Fix errors where practical and document any remaining minor flaws honestly.

[Screenshot: Final-page quality-control checklist or page proof with lettering and art checks]

### 9. Package and validate the deliverables

- Export full-quality page images and organise them by chapter.
- Create per-chapter PDFs and an archive ZIP containing the finished pages.
- Create a compressed, shareable combined PDF when the full-quality files are too large to send conveniently.
- Create an EPUB with the title, author, cover, and contents navigation linking to each chapter.
- Validate the EPUB structure and inspect sample pages from each export format.
- Confirm that lettering remains readable and important visual details, such as the signature red ring, remain visible after compression.
- Record the chapter's word count, panel count, page count, completion date, and any outstanding issues.

[Screenshot: Final output folder showing page images, chapter PDFs, archive ZIP, combined PDF, and EPUB]

## Edge cases and common errors

- **Text does not fit:** Add page space or another page. Never shorten the source or make lettering uncomfortably small.
- **Character appearance drifts:** Repeat the full character lock and approved references in the prompt; regenerate the affected panel.
- **Character age or species is wrong:** Make the description explicit (for example, “young adult woman” or “small stocky human man”) and regenerate.
- **A signature prop is duplicated or changes colour:** Specify exact counts, placement, and colour; inspect every panel where it appears.
- **Art contains gibberish writing:** Prohibit all text and writing surfaces; request blank books and papers or show them from behind.
- **Lettering hides important art:** Compose the image with key faces, hands, and subjects clear of the planned caption and bubble areas; correct the panel or layout.
- **Text is missing, repeated, or reordered:** Stop before artwork generation and compare the reconstructed panel text with the source chapter.
- **One panel is flawed:** Regenerate that panel only; do not redo an entire page unnecessarily.
- **The image generator refuses a scene:** Reframe the visual action while retaining the same story beat and exact text, then document the deviation.
- **Minor defects remain:** Report them clearly rather than claiming the art is flawless.
- **Generation allowance is insufficient:** Estimate panel count and usage before starting a large chapter and agree the budget in advance.
- **Source headings are missing or extraction is incomplete:** Investigate the manuscript and confirm chapter boundaries before splitting or lettering.

## Definition of Done

A chapter is complete when:

- [ ] The chapter's panel text reconstructs the original source exactly, with no omissions, additions, duplication, or reordering.
- [ ] Every panel has approved, wordless artwork that has been inspected against its prompt and character locks.
- [ ] Every page has exact manuscript lettering in the correct reading order.
- [ ] Every finished page has passed text, layout, and visual quality checks.
- [ ] Any remaining defects or scene reframings are documented honestly.
- [ ] Full-quality page images, chapter PDF(s), archive ZIP, combined shareable PDF, and EPUB are produced as agreed.
- [ ] Exported files have been checked for readable lettering, correct page order, and intact visual details.
- [ ] Chapter word count, panel count, page count, completion status, and outstanding issues are recorded.

