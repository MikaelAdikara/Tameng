# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, built to static files and deployed to GitHub Pages from the public repository. No backend: all state lives in the browser (seeded from the team's dummy dataset, persisted in localStorage, resettable).

## Users

- **Judges with a statistics background** reviewing the proposal. Statistically literate, evaluating whether the proposed solution is concrete, data-grounded, and feasible. They see it two ways: as a screen-shared demo driven by the presenter during a 7-minute talk, and by opening the link on their own phones to explore unguided.
- **The roles the prototype simulates** (fictional, illustrative): a parent (Ibu Ayu) managing two of her child's devices; a Kemkomdigi officer monitoring platform compliance with PP TUNAS; a SAPA 129 (Kemen PPPA) officer triaging incoming reports.

## Product Purpose

TAMENG (Tanggap Lindungi Generasi Muda) is a proposed layered digital-safety system that complements PP 17/2025 (PP TUNAS, Kemkomdigi) and the SAPA 129 hotline (Kemen PPPA). It closes two gaps in the current age-restriction policy: children falsify their age (3 of 5 per Kemkomdigi), and the government struggles to measure each platform's safety. The prototype must let a judge see, in under a minute, how one incident flows from a child's device to a parent, to SAPA 129's priority queue, and into a platform's compliance record.

Success: a judge can click through all three roles and see the same report change state across them, and every number on screen traces to the dataset.

## Positioning

Six steps, one data flow: **T**entukan Akses (IKD-based age verification), **A**mankan Gawai (child mode on shared devices), **M**asukkan Laporan (report from the app or SAPA 129), **E**valuasi Urgensi (rule-based urgency by incident type), **N**yatakan Tindakan (restrict, escalate, resolve), **G**aungkan Laporan (aggregated platform report card). The differentiator is that the three government/family surfaces share one record, rather than being three separate apps.

## Operating Context

- Parent app: mobile phone. Shows connected devices (HP Bilqis shared with adults, Tab Bilqis with child mode on), screen time, incidents today, report status (Dilaporkan → Ditinjau platform → Selesai), and a direct SAPA 129 hotline (129 / 08111-129-129).
- Kemkomdigi dashboard: desktop. Platform A/B/C with compliance score (<50% Kritis, 50–79% Waspada, ≥80% Baik), report counts, urgent counts, whether the compliance report was submitted, escalation to supervisors.
- SAPA 129 dashboard: desktop. Today's reports (121), resolved count, priority list by child, urgency queue.
- Reference context available to the prototype: K-means zones of 38 provinces (BPS Susenas 2025) and which TAMENG module each zone prioritises.

## Capabilities and Constraints

- Urgency rule (confirmed, matches the submitted poster): incident category → Urgen / Waspada / Rendah, per the Kategori sheet. Urgen categories (explicit/sexual content, grooming/stranger asking for photos, online gambling invitation) are forwarded to SAPA 129. Not the 0–100 score from the older production document.
- Platform names must be fictional (Platform A/B/C). Real platform names and logos do not appear in the product UI.
- IKD verification is shown as a status only; no NIK is stored or displayed.
- Children appear by nickname only.
- No suggestive imagery (anti-pornography content rule). Incident labels are text only.
- No team name, participant names, or campus name anywhere in the app or repo content. Do not include the poster image or poster drafts in the repo.
- UI language: Bahasa Indonesia.
- All operational data is dummy/illustrative and must be labelled as such; only the zone reference and key statistics are real (with source).

## Brand Commitments

- Name **TAMENG**, expansion **Tanggap Lindungi Generasi Muda**, and the six T-A-M-E-N-G steps with their exact Indonesian labels are binding.
- Visual identity is free: the app does not need to imitate the poster's style, logo, palette, or illustrations.

## Evidence on Hand

- `data/` dataset derived from the team's `Data Prototipe TAMENG.xlsx`: 3 parents, 3 children, 4 devices, 9 incident categories, 121 dummy reports for 2026-12-11, 3 platforms, dashboard summary, 38-province zone table (real, BPS 2025), key statistics with sources.
- Key real statistics (with sources): 24,97% of internet users aged 5–18 (BPS Susenas 2025); ±4,9 juta child accounts closed since 28 March 2026 (Kemkomdigi); 3 dari 5 children falsify age (Kemkomdigi, July 2026); 6 of 8 priority platforms had not submitted compliance reports; Spearman ρ = 0,49 (p = 0,002); Moran's I = 0,66 (p < 0,001).
- No real users, testimonials, partnerships, or official endorsements exist. TAMENG is a proposed concept, not an official government service; the UI must not imply otherwise.

## Product Principles

1. One incident, one record: every role sees the same report, so state changes propagate visibly.
2. Every number has a source and a population; dummy data is labelled dummy.
3. Prove age, not identity: show verification status, never personal identifiers.
4. Urgent first: the most dangerous reports surface at the top of every queue.
5. Calm under stress: a parent reporting an incident is anxious; the path to report and to SAPA 129 is short and unambiguous.

## Accessibility & Inclusion

Text contrast at least 4.5:1; status never encoded by colour alone (use labels/icons alongside). Must work on a phone screen and in a screen-shared laptop window.
