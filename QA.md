# Current release · 8.4

136 listed releases, 116 public and 20 controlled. smoke.py passes in Chromium at 1280, 390 and 320 CSS pixels. Sizes come from file sizes recorded in the official GitHub mirrors at the pinned version. Medication states were taken from existing registry text. Five simulated users (AI agents, not people) tried a preview of this version and their findings informed it.

Not tested for 8.4: a complete download with the generated script, Safari, Firefox, a physical phone or a screen reader. 70 listed releases still have a paper check marked as pending, 12 provider links refused the earlier automated check and 40 returned only a portal page.

The report below describes version 7.2 and is kept as a record.

---

# EEG Data Finder 7.2 · QA and evidence

Version 7.2 includes the white checkbox treatment and streamlined filters. This report records pre-release verification. Open index.html for a local copy. The two independent missing-data handoffs are integrated below.

## Scope

The release IDs, listing status and access categories are unchanged. It contains 148 records. Only the 140 listed releases are embedded. Three samples, four pending items and one unavailable item stay out. The in-house and two held Iowa releases remain excluded. Access labels distinguish 119 public and 21 conditional routes. The labels reflect provider terms, not a current guarantee that a download succeeds.

The earlier targeted provider audit found usable metadata for 100 of 140 routes (76 NEMAR, 24 other). Forty checks were unresolved. This pass examined the metadata already in all 140 records and found 31 version-specific participants.json dictionaries on OpenNeuro. Only public field names were used. No participant values, credentials or signals are included. A dictionary defines a column, not its completeness or the success of a join.

| Evidence | Releases | Interpretation |
|---|---:|---|
| Indexed clinical or demographic fields | 92 | Includes clinical, demographic or procedural fields. 29 dictionary-based records, 27 table-based records, nine earlier release reviews, 19 provider descriptions, four linked subsets and four special scopes |
| Age / sex or gender / diagnosis | 54 / 62 / 30 | Release-level fields. Clinical indications and normal EEG interpretations do not automatically establish diagnosis |
| Age groups | 47 | 15 child or pediatric, 40 adult, 23 aged 65+. Overlapping groups indicate inclusion, not a full distribution |
| Study design | 17 | Two single visits, ten repeated-visit designs, five outcome follow-ups. One repeated-visit study also documents test–retest |
| Overlap | 29 confirmed, 28 possible, 83 not assessed | Includes mirrors, subsets and different versions. Confirmation at resource level does not guarantee a match between any particular two files |
| Channel information / sampling information / format | 65 / 54 / 92 | Includes descriptions of variable sampling and montage, not just numeric values |
| Signal files / explicitly raw | 110 / 5 | Includes multiple signal forms. File extensions do not establish raw status |

The other 48 releases have no positively indexed clinical or demographic fields under the current rules. Some have signal annotations, clinical context or study-only measures. Missing age ranges, visits and release fields remain unknown. Multiple fields and populations in one release may refer to different people or subsets. Search by age for broad demographic reporting. The Age choice in Clinical fields is stricter.

## Independent missing-data audit

The first table (initial_patches.tsv) covered 61 edits across 24 releases. The second (participant_and_provider_patches.tsv) covered 56 across 32. The union is 46 releases. The independent audit reported 39 public participant tables checked. These and the 31 dictionaries above may overlap and must not be added together.

- Accepted the substance of all 117 suggestions. Applied 61 in the first pass and reconciled 49 further changes. Seven SHHS entries were already corrected against the provider file listing. Those duplicate edits were not applied twice. No suggested field was rejected outright.
- Retained prior cautions where relevant. Updated nm000376 and nm001279 with the stronger linked participant tables. For the single-case nm000433 we retained field availability without reproducing personal values. Age at onset, gestational age and age at surgery are distinct from recording age. Current branch summaries are identified separately from pinned release counts.
- SHHS PhysioNet remains listed as a single complete overnight PSG. The 1,000 goal was planned. The EDF and WFDB versions encode one record. The wider NSRR release has separate access. 
- TUH v2.0.1 reports do not supply v2.0.2 person counts. BigP3BCI enrollment sums, the Mendeley 43/42 discrepancy and historical EPILEPSIAE coverage remain unresolved. HFO event annotations are not patient scales.
- The 140 listed rows have the following blank cells. These match the independent estimates. A nonblank clinical entry can be a diagnosis, event, limitation or annotation. A technical note can describe only a format.

| Registry field | 7.1 missing | 7.2 missing |
|---|---:|---:|
| People or proxy IDs | 14 | 13 |
| Recording or signal unit count | 50 | 32 |
| Clinical description | 31 | 14 |
| Demographics | 84 | 61 |
| Technical description | 47 | 28 |

See supplement_url, supplement_date, supplement_scope and supplement_evidence in datasets.csv for the per-release evidence. The index adds field_source, field_basis, dictionary_url and field_dictionary.

## References and access

128 existing article URLs have structured citations, including aliases. 125 link to a DOI and three retain an article link. Metadata uses Crossref, PubMed/PMC, arXiv, publisher and thesis records. The 108 linked source or related records and 22 records with selected reuse keep the original URL and role evidence. This pass did not reread every methods section. The other 32 records lack a linked source or related article. Article counts do not measure quality. Access workflow, manifest, dashboard, route checks and review dates remain in the source and CSV export.

## Browser verification

- Offline Chromium at 1280, 390 and 320 CSS pixels. Light and dark preferences, white unchecked checkboxes, keyboard toggling, focus return, exact counts, chips, URL restoration, CSV order, formula escaping, comparison removal and clear, and highlighted access routes.
- Static and DOM checks of the listed IDs, provider URLs, reference targets, escaped metadata and separation of candidates. No unauthorized releases, hidden audit links, external requests during offline use, document overflow or page exceptions observed.
- Comparison tested at each width and preference with one to four selections. Sticky row and column headers checked after scrolling. See contrast.txt and test-output.txt; the review archive contains screenshots.
- Clinical and epilepsy reviewers tried the new design. We retained the requested removal of audit links, clarified Iowa UPDRS scope and preserved candidate warnings after search changes and shared-link restores.
- PD EO UPDRS returned Iowa rest plus three separately marked leads. Raw clinical iEEG returned ds004944 plus eleven leads. VaD and PDD each matched CAUEEG exam labels. Healthy EO age returned twelve.

Pre-release QA did not include live deployment, end-to-end credentialed download, physical handset, Safari/Firefox, screen-reader or live clipboard test. The local link fallback works at the same file path. The project remains a curated index, not a complete census.

Final owner feedback: clarified the age filter cutoffs and that cohort categories indicate inclusion, not exclusivity. Verified the age hint and 65+ facet at 1280, 390 and 320 CSS pixels. Root independently reran the full regression and comparison suite.
