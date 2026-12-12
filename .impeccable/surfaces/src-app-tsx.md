---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface brief: TAMENG prototype (all three roles)

Scope: the whole web prototype (parent app, SAPA 129 report center, Kemkomdigi platform status, Tentang & Data). Mode: Operate.
Audience: final-round statistics judges, watching a screen-shared demo and opening the link on their own phones.
Task: trace one incident from a child's device to the parent, into SAPA 129's priority queue, and onto a platform's compliance record; see the same record change state everywhere.
Constraints: Bahasa Indonesia; fictional platforms A/B/C; children by nickname; IKD shown as status only; all operational data labelled ilustrasi; no national emblem or anything implying an official service.
Memorable moment: the Lencana Usia as a real 3D holographic credential whose name and NIK are taped over, so only the verified age shines through the foil.

Redesign (user-pinned, 2026-12-12): user rejected the pale security-paper rendition as not premium and chose "Kartu Hologram 3D" on a dark premium theme. The credential thesis stays; the world moves from paper under daylight to a credential under raking light.

## Direction contract

THESIS: Every record is a security credential that reveals only what the next person needs, and its hologram proves it is genuine. Refuses both the GovTech default (white sidebar, KPI cards, blue accent) and the generic dark SaaS look (near-black plus one neon accent with glowing edges).

OWN-WORLD: Blue-black ink ground (#070b16 to #111a30, stepped surfaces, hairline light borders, no black shadows), guilloche linework in luminous print blue at low alpha, holographic thin-film foil (spectral, view-angle driven) reserved for genuineness marks only: the Lencana Usia and the platform compliance seals. Role hues lifted for dark (Orang Tua teal, SAPA 129 violet, Kemkomdigi blue) own their tab and shell accents. State colours coral-red / amber / green with labels. One reserved trace orange follows the traced report across roles. Serials in red Spline Sans Mono; Archivo variable with the width axis for display; tabular numerals.

STORY: The judge sees a tilted phone whose Lencana Usia is a real 3D card catching light as the pointer moves; taps through to report an incident; watches the report fly out of the phone into SAPA 129's queue, where it lands pinned in trace orange; forwards it; then sees Platform A's foil seal and numbers update in Kemkomdigi.

FIRST VIEWPORT: Desktop: 64px glass-free top bar (wordmark, role tabs with a sliding indicator, ilustrasi stamp); left 410px stage holding the phone in slight 3D perspective that straightens on hover/focus, the WebGL Lencana Usia at the top of its home screen; right work area with the SAPA tally (rolling numbers), the trace strip, and the sortable queue. Mobile: phone app fills the screen, the 3D card responds to tilt (gyro after tap permission) or drag; role tabs in the top bar.

FORM: Kartu Pengaman, night rendition (user-pinned evolution of grounded candidate 7 of 7). SEED REFERENCE seed:fad2f46b10442313. Signature interaction: WebGL holographic credential (Three.js, lazy loaded, CSS 3D fallback) plus the report flight from phone to queue (Motion springs). Motion grammar: 150 ms press, 240 ms state, 420 ms view with expo ease-out; one spring for the flight; number rolls on tally change; reduced motion keeps everything static with colour/opacity feedback only; continuous rendering pauses off-screen and when the tab is hidden.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
