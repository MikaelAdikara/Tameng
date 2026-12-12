---
name: TAMENG
description: One child-safety record, held as a graphite credential on a black ground; colour appears only where it carries meaning.
colors:
  ground: "#000000"
  paper-0: "#0c0c0c"
  paper-2: "#161616"
  paper-3: "#222222"
  line: "#262626"
  line-soft: "#1b1b1b"
  hair: "rgb(255 255 255 / 0.08)"
  ink: "#f4f4f4"
  ink-2: "#b8b8b8"
  ink-3: "#8c8c8c"
  serial: "#d6d6d6"
  on-accent: "#000000"
  ortu: "#38c9a6"
  ortu-tint: "rgb(56 201 166 / 0.13)"
  sapa: "#a48fff"
  sapa-tint: "rgb(164 143 255 / 0.14)"
  komdigi: "#5ea5ff"
  komdigi-tint: "rgb(94 165 255 / 0.13)"
  urgent: "#ff5d72"
  urgent-ink: "#ff95a3"
  urgent-tint: "rgb(255 93 114 / 0.14)"
  alert: "#f6c453"
  alert-ink: "#f8d27c"
  alert-tint: "rgb(246 196 83 / 0.14)"
  ok: "#45d18b"
  ok-ink: "#7fe3ae"
  ok-tint: "rgb(69 209 139 / 0.13)"
  trace: "#ff8a3d"
  trace-ink: "#ffb27c"
  trace-tint: "rgb(255 138 61 / 0.12)"
typography:
  headline:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 680
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title-phone:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 660
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 640
    lineHeight: 1.25
    letterSpacing: "-0.012em"
  figure:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 620
    lineHeight: 1.1
    letterSpacing: "-0.03em"
    fontFeature: "'tnum' 1"
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 430
    lineHeight: 1.5
    letterSpacing: "0.004em"
    fontFeature: "'tnum' 1"
  body-small:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 430
    lineHeight: 1.45
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 520
    letterSpacing: "0.005em"
  serial:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 600
    letterSpacing: "0.02em"
  wordmark:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 720
    lineHeight: 1
    letterSpacing: "0.07em"
    fontVariation: "'wdth' 115"
rounded:
  tag: "6px"
  sm: "8px"
  md: "12px"
  lg: "18px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  section: "30px"
  stage: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-role-sapa:
    backgroundColor: "{colors.sapa}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-role-ortu:
    backgroundColor: "{colors.ortu}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-urgent:
    backgroundColor: "{colors.urgent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  tag-urgent:
    backgroundColor: "{colors.urgent-tint}"
    textColor: "{colors.urgent-ink}"
    rounded: "{rounded.tag}"
    padding: "0 9px"
    height: "24px"
  tag-trace:
    backgroundColor: "{colors.trace-tint}"
    textColor: "{colors.trace-ink}"
    rounded: "{rounded.tag}"
    padding: "0 9px"
    height: "24px"
  panel:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  input-search:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px 0 36px"
    height: "40px"
  role-tab-selected:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 15px"
    height: "38px"
  segment-selected:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 13px"
    height: "32px"
---

# Design System: TAMENG

## Overview

**Creative North Star: "The Credential in the Dark"**

Everything sits on a pure black ground. Surfaces are flat near-black planes cut out by one-pixel neutral borders, and the only object that catches light is the Lencana Usia: a graphite card whose diffraction foil shifts as it is tilted. The rest of the interface stays quiet so that object can carry the brand. Greys do the structural work. Colour is a signal, never decoration: a role dot says whose desk you are at, a status colour says how dangerous a report is, and one orange says "this is the record we are following" in every role at once.

The density suits an operations desk shown on a shared screen: ruled tables, tally strips and record cards with sentence-case field labels, headings set firm but not shouting (Archivo at 620 to 680), and serials in a monospace so a report number reads like it was printed on a document. Motion is short and deliberate (150 / 240 / 420 ms on one expo ease-out curve). There are two set pieces, and only two: the credential, and the report flying from the phone to the desk that receives it.

The world turns down two defaults by name: the GovTech look (white sidebar, KPI cards, one blue accent) and the generic dark SaaS look (near-black with a neon accent and glowing edges). On this black there is no navy cast, no coloured glow, no frosted glass.

**Key Characteristics:**
- Pure black ground (#000) with a short stepped ramp of neutral near-blacks; no hue in any neutral.
- Depth from one-pixel borders and tonal steps, not shadows or glow.
- Colour only for meaning: three role hues, three status hues, one trace orange.
- Archivo Variable at moderate weights with tight negative tracking on headings; Spline Sans Mono for serials, phone numbers and timestamps.
- Sentence-case labels throughout the interface chrome.
- One WebGL holographic credential, and one spring-driven report flight.

## Colors

A neutral black-and-grey field where every saturated pixel stands for something.

### Primary
- **Bone White** (ink): primary text, headings, the default primary button fill, focus rings, and the "done" step marks on a record. On black it is the brightest thing on screen apart from the credential foil.

### Secondary (role hues)
Each role owns one hue. It appears in that role's tab dot, its step seals (the T-A-M-E-N-G letters), the fill of its primary action, and its selected-choice state. Nowhere else.
- **Guardian Teal** (ortu): the parent app's accent: bottom-nav active item, report button, child-mode-on state, checked choice border.
- **Hotline Violet** (sapa): the SAPA 129 desk: its tab dot, the hotline number, the "call" and "forward" buttons.
- **Regulator Blue** (komdigi): the Kemkomdigi desk: its tab dot, "under platform review" status, and the category-by-platform heat matrix whose cell alpha scales with count.

### Tertiary (status and trace)
- **Signal Red** (urgent, with a lighter ink and a 14% tint): Urgen and Kritis. Solid fill only for the unseen-count badge, urgent buttons and score bars; tags and verdicts use the tint with the ink text.
- **Caution Amber** (alert): Waspada, risky-device warnings, the "ilustrasi" stamp dot, and the ILUSTRASI mark on the credential.
- **Clear Green** (ok): Baik, Selesai, the current step on a record's progress line.
- **Trace Orange** (trace, with ink and a 12% tint): reserved for the one record being traced (the seeded default is LP-0115; a freshly submitted report takes over the trace). The same orange border and tint mark it in the parent's report list, the SAPA trace strip and queue row, the platform's rapor row, and the flight card.

### Neutral
- **Ground** (#000 via ground): page, top bar, phone screen, and bottom nav.
- **Surface** (paper-0): panels, record cards, list rows, tables, inputs.
- **Raised** (paper-2): secondary buttons, the role-tab pill, hover fills, icon wells.
- **Pressed** (paper-3): selected segment, scrollbar thumb, empty scale track, sheet grabber.
- **Rule** (line) and **Soft Rule** (line-soft): panel borders, and the dividers inside tables and tally cells. **Hairline** (hair, white at 8%) separates the top bar and bottom nav from content.
- **Secondary Ink** (ink-2) and **Tertiary Ink** (ink-3): supporting copy, and labels, metadata and table headers. Tertiary ink on black still clears 4.5:1.
- **Serial Grey** (serial): report and credential serial numbers.

### Named Rules
**The Meaning-Only Rule.** A saturated colour on screen must answer "whose role?", "how urgent?" or "is this the traced record?". If it answers none of these, it is grey.

**The One Trace Rule.** Trace orange marks exactly one record at a time and looks identical in every role. Never use it for emphasis, links or calls to action.

**The Label-With-Colour Rule.** Status colour always comes with a word and an icon (Urgen with a shield, Waspada with a triangle, Rendah with an info mark). Colour alone never encodes state.

## Typography

**Display / Body Font:** Archivo Variable (with Archivo, system-ui)
**Label/Mono Font:** Spline Sans Mono 500 and 600 (with ui-monospace)

**Character:** A sturdy grotesque at moderate weights. Headings get firmness from negative tracking, not from heavy weight. Paired with a technical mono that makes every serial look stamped. Tabular numerals are on globally so figures line up in tables and tallies.

### Hierarchy
- **Headline** (680, 32px, 1.1, -0.025em; 26px under 720px): the view heading on each desk.
- **Title, phone** (660, 22px, 1.15, -0.02em): the parent app's greeting and screen titles (20px / 650 for sub-screen bars).
- **Title** (640, 19px, 1.25, -0.012em): section heads, record titles and sheet titles. Smaller titles step down to 16-17px at 620-640, with tracking from -0.01em to -0.015em.
- **Figure** (620, 34px, 1.1, -0.03em, tabular; 28px under 720px): tally numbers, which roll to their new value when the count changes.
- **Body** (430, 15px, 1.5): running text. Descriptions cap at 60-64ch.
- **Body small** (13-14px): metadata, sub-lines, notes, table cells (14px).
- **Label** (520, 12px, sentence case, tertiary ink): field labels on records, tally captions, table headers.
- **Serial** (Spline Sans Mono 600, 0.02em): report IDs, credential serial, hotline numbers, log timestamps (12-17px depending on context).
- **Wordmark** (720, 18px, width 115%, 0.07em): the TAMENG name in the top bar. It is the only uppercase, letter-spaced setting in the interface chrome.

### Named Rules
**The Sentence-Case Rule.** Labels, tabs, table headers and section heads are sentence case at normal tracking. Uppercase with wide tracking belongs only to the wordmark and to the field labels printed on the credential face, where it is the native voice of an ID card.

**The Moderate Weight Rule.** Interface headings stay between 620 and 680 and get their firmness from negative tracking. The 800-weight expanded numeral exists only on the credential's age figure.

## Layout

Desktop (1180px and up) is a two-column stage, max 1720px wide: a 420px device column holding the parent phone, sticky 88px from the top, and a fluid work column for the selected government desk, with a 40px gap and 28/36/56px padding. A 64px sticky top bar holds the wordmark, role tabs and the "ilustrasi" stamp. Desks stack their sections at a 30px rhythm. Inside sections, lists use 8px gaps, field grids 12-16px, and panels pad at 14-22px.

Below 1180px the phone frame dissolves. The parent app becomes the page, the top bar wraps, role tabs move to a horizontally scrolling row (the parent tab appears there), and only one role shows at a time. Under 720px tallies go from four columns to two, rapor rows and record fields stack, and the view head stacks. Under 560px the SAPA queue table turns into stacked record rows (ID, time and urgency on top, then category, then child and status), and edge padding drops to 0-16px.

## Elevation & Depth

The system is flat. Panels have no shadow. Depth comes from a stepped near-black ramp (ground, surface, raised, pressed) and from one-pixel rules. Real shadows appear only on objects that physically sit above the page: the presentation phone, the credential's cast shadow, the bottom sheet, and the flight card. Each is a dark, wide falloff, never a coloured glow.

### Shadow Vocabulary
- **Phone body** (`box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.10), inset 0 2px 1px rgb(255 255 255 / 0.12), 0 50px 90px -30px rgb(0 0 0 / 0.85), 0 18px 36px -18px rgb(0 0 0 / 0.7)`): the machined desktop phone only.
- **Flight card** (`box-shadow: 0 24px 50px -12px rgb(0 0 0 / 0.9)`): the in-flight report copy.
- **Sheet** (`box-shadow: 0 -20px 50px rgb(0 0 0 / 0.6)`): bottom sheets inside the phone.
- **Credential shadow**: a blurred radial ellipse under the card that slides opposite to its tilt.
- **Landed pulse** (`box-shadow: 0 0 0 0 → 12px rgb(255 138 61 / 0.5 → 0)`): a single ring when the traced record lands. It is a response to state, not an ornament at rest.

### Named Rules
**The Border-Not-Glow Rule.** On black, separation comes from a one-pixel neutral border or a step in the ramp. Never from a glow, a coloured shadow or a blurred backdrop.

## Shapes

Gently rounded panels (12px), larger rounding for prominent containers (18px for the hotline card and the mobile app frame), pill shapes for every button, tab, segment and input, and tighter 6px corners for tags. Circles are reserved for meaning marks: role dots (7px), step seals (22px with a 1.5px ring), progress marks and urgency dots in the matrix legend. The credential is the one physical object, with real card proportions (1.585:1) and card-like corner rounding. Dashed rules appear only as internal tear lines (a record's footer, the trace strip's action row).

## Components

### Buttons
Quiet, pill-shaped and decisive.
- **Shape:** full pill (999px), 40px tall (32px small, 50px for the report submit).
- **Primary:** bone-white fill with black text by default. A role's own hue replaces the fill when the action belongs to that role (teal for the parent's report, violet for calling or forwarding to SAPA 129).
- **Urgent:** signal-red fill with black text, for actions on urgent records.
- **Hover / Focus:** filled buttons brighten 10%; secondary buttons step from raised to a lighter fill and border. Press scales to 0.97 in 150ms. Focus is a 2px bone-white outline offset by 2px.
- **Secondary / Ghost:** raised fill with a rule border, or transparent until hover.

### Tags and status
- **Tags:** 24px tall, 6px corners, a tinted fill, ink text, an inset one-pixel ring in the same hue, and always an icon plus a word (Urgen, Waspada, Rendah, Baik, Kritis, Ditelusuri). "Baru" is a solid bone-white tag.
- **Status labels:** icon plus text in the status colour, no fill (Dilaporkan grey, Ditinjau platform blue, Selesai green).

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** surface on the black ground.
- **Shadow Strategy:** none (see Elevation).
- **Border:** one-pixel rule. Inner dividers use the soft rule.
- **Internal Padding:** 14-22px.
- **Record card:** a darker band carrying the serial and title, a ruled grid of sentence-case fields, a progress line of step marks (done in bone white, current in green), and a timestamped log. When traced, the border turns trace orange.
- **Tally strip:** one bordered block of four ruled cells (label, rolling figure, caption), not separate KPI cards.

### Inputs / Fields
- **Style:** pill, 40px, surface fill, one-pixel rule border. The search field has a leading 16px icon.
- **Focus:** the border lightens to secondary ink; there is no glow.
- **Choice tiles:** 46px rows with a 12px radius. When checked they take a teal border, an 8% teal fill and a one-pixel teal ring. Validation errors are urgent-ink text at weight 600.

### Navigation
- **Role tabs:** pill tabs, 14px at weight 620, tertiary ink until selected. The selected tab sits on a raised pill that slides between tabs on a spring (stiffness 420, damping 36), and its role dot goes from 55% to full opacity. An unseen-report count shows as a solid red badge.
- **Segments:** pill track on surface; the selected option fills with pressed grey.
- **Phone bottom nav:** three items on black under a hairline. The active item turns teal, and the centre report item is a teal tile.

### Lencana Usia (signature)
A graphite credential (face gradient from #2a2a2d through #141416, card edge #3a3a3c) painted once into 1024 by 646 canvases. The front shows the shield and wordmark, the serial, three field labels (name, ID number, birth date) covered by dark "TIDAK DIBAGIKAN" tape, a faint rosette emblem, and the verified age as a huge expanded numeral. The back states what the platform receives, using green check and red cross marks. Both faces carry an amber ILUSTRASI mark. Faint guilloche linework and rosettes are printed into the card faces only.

A Three.js shader adds thin-film diffraction only where the luminance mask allows it: the border inset, the guilloche, the emblem, and a 32% ghost of the age numeral. Hue follows card position and tilt, with a fine grating, a specular sheet that slides opposite to the tilt, and sparse glints. Pointer, horizontal touch drag and device tilt drive one spring (k 60, d 13). The gyro permission is requested on the first tap, a tap flips the card on a stiffer spring, and the card sways gently when idle. Three.js loads lazily: a CSS 3D card with a colour-dodge conic foil shows first and remains the fallback when WebGL2 is missing. Rendering pauses off-screen and when the tab is hidden. With reduced motion the card's geometry never moves and the pointer shifts only the foil's hue.

### Report flight (signature)
When a parent submits a report, a small card (dark warm fill #140c06, one-pixel trace border, an urgent or send icon, the serial and a label) rises from the submit button and travels along a quadratic arc to the SAPA trace strip, or to the SAPA tab on a phone. One Motion spring drives it (stiffness 70, damping 15). The target is re-measured every frame. The card leans and scales along the arc and fades in over the first 10% and out over the last 10%. On landing, the strip plays the trace-orange landed pulse. The flight is skipped entirely under reduced motion.

### Compliance seal
A hypotrochoid rosette in white at 32% inside a ring drawn in the platform's status colour, with the score printed in the centre. The petal count grows with the score, so a weak platform's seal prints visibly thinner.

## Do's and Don'ts

### Do:
- **Do** keep the ground pure black (#000) and every neutral a true grey with no hue.
- **Do** separate surfaces with one-pixel rules and the near-black ramp; panels stay flat.
- **Do** give each role's hue only to that role's dot, step seals, own primary action and selected state.
- **Do** pair every status colour with a word and an icon.
- **Do** mark the traced record with the same orange border and tint wherever it appears, in every role.
- **Do** set interface labels in sentence case, with headings at 620-680 and negative tracking.
- **Do** set serials, phone numbers and log times in Spline Sans Mono; set figures in Archivo with tabular numerals.
- **Do** keep motion on 150 / 240 / 420 ms with the expo ease-out curve, and give every animation a reduced-motion path that keeps geometry still.
- **Do** keep holographic foil on genuineness marks (the credential) only, within its mask.

### Don't:
- **Don't** add navy or blue casts to the ground, scrims or neutral tags.
- **Don't** use coloured glows, neon edges or backdrop blur on any surface.
- **Don't** put guilloche linework on interface panels; it is printed only on the credential faces.
- **Don't** use uppercase, letter-spaced kickers or eyebrow labels above headings.
- **Don't** use trace orange for emphasis, links or calls to action.
- **Don't** add a third set-piece animation alongside the credential and the flight.
- **Don't** build KPI-card grids; figures live in ruled tally strips and single ruled lines.
