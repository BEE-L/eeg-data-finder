# QA · version 8.5

Catalog updated 2027-01-02: 140 listed releases, 119 public and 21 controlled. 74 have a download script. Prior full interface and download review: 2027-01-01 (v8.4).

## 2027-01-02 healthy aging reference additions

- SRM ds003775 v1.2.1: tagged tree contains 153 raw EDF paths from 111 IDs (111 first visits, 42 second visits); all 111 participant-table ages and sexes present. NEMAR mirror not added separately.
- CHBMP: CONP portal lists 282 parent-cohort participants and registered CC BY-NC-SA access; CONP Git tree has 250 unique EEG EDF IDs. Age/clinical fields described for the parent cohort; actual EEG-subset linkage is unverified.
- EEGCAP (DOI 10.18710/KQIA63) v1: official Dataverse file inventory, 129 unique EEG IDs, 128 complete EC-rest triplets, 255 total EEG recordings; source reports 129 people.
- MINDMAP (DOI 10.18710/D5IO4R) v1: 91 unique EEG IDs, 91 complete EC-rest triplets, 260 total EEG recordings; source reports 93.
- For the two Dataverse releases, README and one BrainVision header each confirm EC protocol and 35 signals in the inspected header, sampling interval 2000 microseconds (500 Hz); the EEGCAP BIDS JSON reports 512 Hz. Use individual headers for sampling. Questionnaire Q2/Q3/Q4/Q6 age/gender/education/handedness mapping checked against distributed column headers; values and completeness not audited. No matching resting EEG file IDs between releases; independent participants not established (same group and linked papers). All counts are file inventory evidence, not waveform QA.
- LIFE-Adult and Stockton not listed in this update: no specific publicly released EEG file inventory or confirmed direct release; LIFE-Adult institutional project applications are possible, but the specific article says authors lack permission to share. CHBMP's registered access is a documented release.
- No new download scripts were enabled. Existing 74 inventories and routes are unchanged.
- Rebuilt static HTML and ran Chromium smoke tests at 1280, 390 and 320 px, including search, source links, details for all four new releases, existing filters and download flows. All passed. The 12 download unit tests passed. Firefox/WebKit, physical devices and full recording downloads were not rerun for this data-only update.

## Interface tests (v8.4 baseline)

| Engine | Widths | Result |
|---|---|---|
| Chromium (Playwright, smoke.py) | 1280, 390, 320 px | Pass |
| Firefox 162 (Selenium, cross_browser.py) | 1280 px and a 390 px frame | Pass |
| WebKitGTK 2.52 (Selenium, cross_browser.py) | 1280 px and a 390 px frame | Pass |

Covered in all three engines are search, typo suggestions, filters, shortcuts, selection, comparison, share links, single and batch script dialogs, and horizontal overflow. Firefox and WebKit also covered opening and closing a dialog by keyboard, focus return, Details, filter menus and tab order. No page errors, console errors or warnings were recorded in any engine. A missing site icon, which caused a console error on the live site, was added.

WebKitGTK shares Safari's engine but is not Safari. **Not tested** are Safari on macOS or iOS, a physical phone, a screen reader, and live clipboard copying.

## Download scripts

- For all 74 releases, the file inventory embedded in the script was rebuilt from the official OpenNeuro or NEMAR GitHub repository at the pinned version, and its fingerprint matched. All 217 metadata and participant table checksums matched.
- Dry runs were executed for one OpenNeuro and two NEMAR scripts.
- A real OpenNeuro download of ds002778 saved dataset_description.json and participants.json and verified both checksums, through the script's official GitHub fallback. participants.tsv stopped because the test environment blocks openneuro.org.
- NEMAR recordings redirect to signed storage, which the script first refused with HTTP 302. It now follows one redirect, over HTTPS, to the exact NEMAR storage host, when the path holds the same dataset ID, byte count and SHA-256 as the manifest. Any other redirect, and any second one, is refused. The signed address is not printed.
- test_eeg_plan.py runs the real request, redirect, checksum and saving code against a simulated network. It covers a successful recording, 18 altered addresses, a second redirect, an expired signature, changed bytes and wrong lengths. The success case fails on the previous script with the same HTTP 302.
- The redirect rule accepted the storage names of all 10,300 large recording, derivative and stimulus files across 40 NEMAR releases, built from the official repositories.

Reported by Daniel Vered, tested independently outside this environment:

- A recording from OpenNeuro ds003195, and metadata from OpenNeuro and NEMAR, downloaded with the script.
- The signed NEMAR address for nm001001 sub-01 returned 676,000 bytes whose SHA-256 matched the manifest. This was before the fix, by following the address directly.

**Not yet verified** is a live NEMAR recording download with the corrected script. The test environment blocks NEMAR's servers.

## Sizes

Full release sizes are decimal units and include derivatives and source files. They were summed from file sizes recorded in the official repositories at the pinned version. The recordings package is listed separately because it is often smaller.

- OpenNeuro's own figure was compared for 12 releases. Nine agree within 0.02 percent. ds004504 and ds003876 agree once derivatives are excluded, which OpenNeuro's figure leaves out. ds004080 agrees within 0.05 percent after the same adjustment.
- NEMAR's own figure was compared for eight releases at the same version. All agree within 0.01 percent.
- nm000276 is pinned to v1.0.0 (3.3 TB). The latest NEMAR version is larger (5.2 TB).
- Sizes of the other releases were not compared with a provider total.

## Clinical fields

Common fields such as age, sex, diagnosis, MoCA, MMSE, UPDRS and surgical outcome were compared with the participant tables of 73 releases. Presence of values was checked, not their accuracy. ds005486 has no participant table.

- Added missing fields for ds004574, nm000149, nm000169, nm000349, nm000399, nm000443 and nm000456.
- Seizure onset zone labels were found in the channel tables of ds004100 (57 of 57 participants) and ds003876 (39 of 39). ds003029 mentions them, but they are not in its channel tables, so the link stays unconfirmed.
- Electrode locations and surgery type were moved to unconfirmed for ds003029 and ds003876, and resection for ds003029.
- nm000144 and nm000158 repeat one age for every participant, so age is not listed as an individual field.
- ds003800 has age, sex and MMSE columns, but identifiers do not match the recordings, so the link stays unconfirmed.
- Medication state is recorded for 11 releases, from the dataset documentation or paper. It is not stated for the Iowa and NeuroEPO releases and was left blank.
- Iowa overlap was recounted from participant numbers, without their final task digit. All four releases share 134 (91 PD, 43 controls). All participants in ds004574 (146), ds004579 (139) and ds004580 (147) are also in ds004584 (149). Age and sex agree for all but one. All 94 ds007020 IDs match labels in ds004584. That overlap stays marked as possible, because no source confirms it.

Fields of releases without an open participant table were not rechecked.

## Team credits

HEEDB was rechecked. The dataset citation for version 4.1 is led by Zafar. The descriptor paper is led by Sun and Jing. Both are now shown.

Two releases, ds005420 and ds007801, name authors but no institution. They are marked as unconfirmed.

| Release | Credit | Source |
|---|---|---|
| HEEDB 4.1 | Zafar et al. (dataset), Sun, Jing et al. (paper), four Boston hospitals | BDSP citation for version 4.1 and the descriptor paper, doi:10.1111/epi.18487 |
| nm001001 | Kural et al., Aarhus University Hospital | Author affiliation in PubMed, doi:10.1212/WNL.0000000000009439 |
| nm000456 | Shi et al., University of Pennsylvania | Dataset author list and README |
| nm000413 | Wang, Lanzhou University | NEMAR dataset record. The README does not name the hospital. |
| ds003498 | Fedele et al., University Hospital Zurich | Author affiliation in PubMed, doi:10.1038/s41598-017-13064-1 |
| ds007445 | Panchavati et al., University of California, Los Angeles | Author affiliation in PubMed, doi:10.1212/WNL.0000000000218737 |
| nm000183 | Nejedly et al., Mayo Clinic, Rochester | Author affiliation in PubMed, doi:10.1038/s41597-020-0532-5 |
| nm000444 | Stacey and Gliske, University of Michigan | Dataset README |
| nm000463 | Lin and Stacey, University of Michigan | Author affiliation in PubMed, doi:10.1093/braincomms/fcae032 |
| nm000376 | Moraresku et al., Institute of Physiology, Czech Academy of Sciences | Author affiliation in PubMed, doi:10.1007/s12264-025-01371-x. Patients were recorded at Motol Epilepsy Center, Prague. |
| ds007801 | Topuz, Institution unconfirmed | Dataset author list only. No affiliation found in the OpenNeuro or NEMAR record. |
| nm001279 | Cassidy, University of North Carolina at Chapel Hill | Dataset record and ethics statement in the README |
| ds007176 | Henao Isaza et al., Universidad de Antioquia | Funding and ethics statements in the dataset description |
| ds005420 | Sánchez Gama et al., Institution unconfirmed | Dataset author list only. No affiliation found in the OpenNeuro record. |
| nm001511 | He and Tan, University of Oxford | Dataset citation and author affiliation in PubMed, doi:10.1523/JNEUROSCI.0770-21.2021 |
| nm001476 | He et al., University of Oxford | Dataset citation and author affiliation in PubMed, doi:10.7554/eLife.60979 |
| nm001513 | Rodriguez et al., University of Oxford | Dataset citation in the README |
| nm001527 | Thenaisie et al., Lausanne University Hospital and University of Lausanne | Author affiliation in PubMed, doi:10.1126/scitranslmed.abo1800 |
| nm001462 | Noor et al., Duke University | Author affiliation in PubMed, doi:10.1016/j.clinph.2026.2111854 |
| nm000433 | Dold et al., Radboud University, Nijmegen | Author affiliation in PubMed, doi:10.1088/1741-2552/adbb20. The patient was recorded at the Medical Center - University of Freiburg. |
| nm000441 | Fischer et al., University of Oxford | Author affiliation in PubMed, doi:10.1523/JNEUROSCI.3596-17.2018 |
| nm000424 | Szabo et al., HUN-REN Institute of Experimental Medicine, Budapest | Author affiliation in PubMed, doi:10.1038/s41467-026-71502-z. Patients were recruited at Semmelweis University. |
| nm000432 | Zavala et al., National Institute of Neurological Disorders and Stroke, Bethesda | Author affiliation in PubMed, doi:10.7554/eLife.31007 |
| nm000443 | Wiest et al., University of Oxford | Author affiliation in PubMed, doi:10.1002/mds.29302. Patients were recorded at St George's University Hospitals, London. |
| nm000399 | Wang et al., University of Pittsburgh | Author affiliation in PubMed, doi:10.1523/JNEUROSCI.1332-21.2022 |
| nm000401 | Pearson et al., Duke University | Author affiliation in PubMed, doi:10.3389/fnins.2017.00646 |

## Open items

- 59 listed releases link a paper that has not been checked in full. Details says so. Another 11 have a pending paper check and no linked paper.
- In the last automated link check, 12 provider pages refused the request and 40 returned only a portal page.
- Two panels of simulated users (AI agents, not people) tried previews, five and then three. The last panel reported no release blocker. Its main finding, that ALS matched inside the word also, was fixed. No human usability test has been done.

---

The report below describes version 7.2 and is kept as a record.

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
