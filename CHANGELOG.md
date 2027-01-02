# 8.5

- Added SRM Oslo, CHBMP, EEGCAP and MINDMAP as additional aging references, with source-specific count and access caveats. Potential EEGCAP/MINDMAP overlap remains unassessed beyond file-ID comparison.
- Registry now lists 140 releases (119 public and 21 controlled). The download-script inventory is unchanged.
- Updated source verification and QA notes. No interface redesign or other existing registry changes.

# 8.4

- Download script replaces Download. The dialog states that the default command is a dry run, that metadata is the default package, and how large the recordings package is.
- Added release sizes for all 74 datasets with a download script. Team credits added for 25 releases, each with its source in the owner_source column.
- Fixed NEMAR recording downloads. The script follows one signed redirect to NEMAR storage, only when the address names the expected dataset, size and SHA-256. Other redirects are still refused.
- Checked listed clinical fields against 73 participant tables and corrected the differences. Seizure onset zone labels added for ds004100 and ds003876.
- Comparison reports documented participant overlap, including an indirect link through a third release. It makes no statement about compatibility or independence. A link opens the comparison directly.
- Search handles typos, full disease names, medication state, coma and seizure onset terms. Empty results explain which term failed.
- Population shortcuts, filters for comparison group, medication state and download route, and sorting by download size.
- Cards stay short. Medication state, related listings and owner requests are in Details.
- About keeps the short introduction, with expandable notes on scope, abbreviations, license and citation. Added CITATION.cff and an issue form.
- Catalog data under CC0 1.0 and code under MIT-0. Original datasets keep their own licenses.

# Download button and neurology scope

- Open a single supported release’s download plan directly from its Download button.
- Removed four general sleep resources (Sleep-EDF Expanded, CAP, NCH and the single PhysioNet SHHS sample). Sleep / PSG remains available for neurological cohorts. The catalog now lists 136 releases, with 116 public and 20 controlled routes.

# 8.3

- Simplified the release list. Open Details for clinical fields, acquisition, contributors and references.
- Open Filters for sample queries and advanced criteria. Select Compare to reveal selection boxes.
- Retained all 140 listings, their metadata, and the existing comparison and export rules.

# 8.2

- Separate modality and recording condition. Match any or all selected clinical fields within a release.
- Compare up to four releases, navigate one column at a time on small screens and export the selection with its uncertainty notes.
- Refine metadata and distinguish BIDS organization from file format. The 140 releases include 119 public and 21 controlled routes.
- Run smoke.py for the current browser checks. The previous QA report describes v7.2.

# 7.2

- Clarified that age filters indicate inclusion, not exclusive cohort composition; source-defined labels may use different cutoffs.

- Simplified cards with cohort, recordings, demographics and clinical fields. Open dataset and the access badge are in the header. Details separate clinical evidence, acquisition specifications, overlap, terms and scientific references.
- Advanced filters include age group, study design, clinical fields and annotations. Keep typing diagnoses and signal forms. Removed the separate menus for diagnosis, comparator and signal form. Added removable filter chips.
- Reworked comparison into a light, high-contrast table with sticky headings, distinct count units, caveats and persistent candidate warnings. Selected releases are shareable across searches.
- Integrated 117 independent field suggestions across 46 releases, including the one-PSG PhysioNet SHHS correction. The number of listed releases remains 140. See [QA](QA.md) for coverage, non-equivalent counts and superseded evidence.
- Structured 128 existing paper links as scientific references with separate DOI or article links. Audit provenance remains in the CSV export.

## 7.1

Added documented signal discovery and separated uncertain candidates from exact matches and exports. Added VaD and PDD exam labels plus additional clinical scope.

## 7

Introduced release comparison, filter links, CSV export, structured annotations and a bibliography. Retained the cohort registry and original public access routes.

# v6 · review changes from v5.6

- Added a brief About panel, a working footer email link, short evidence details, overlap alerts and five live NEMAR citation dashboard links. Retained the four multi-select menus, separate DBS-LFP signal category and compact result fields.
- Added 47 listed releases. These include the Iowa tasks, movement recordings, epilepsy monitoring and derivatives, Huntington, MCI, ALS, aging, stroke and sleep cohorts. The independent discovery review contributed Cork neonatal HIE, NCH pediatric sleep and Sleep-EDF Expanded. MPI-LEMON is the external Leipzig cohort.
- Promoted Bonn and Bern–Barcelona pooled excerpts with split caveats and EPILEPSIAE with a paid license. SeizeIT1 is unavailable. Three samples and four pending records remain outside the interface. No internal studies, embargoed leads, isolated MER, simulated signals or feature-only candidates were added.
- Corrected Iowa mortality, TDBRAIN access, CAUEEG age and protocol, P-ADIC login and cohort disagreement, UCLA/Penn surgical provenance, ICU counts and several clinical labels. Preserved uncertainty for folder counts, source-versus-release differences, repeated visits and mismatched denominators.
- See changes.csv for release-level status, edited fields and processing flags. The editorial setting and search labels are discovery aids.

## v6.1 · display corrections
- Preserve reported age ranges, proportions, sex counts and evidence qualifiers on the result cards. Age queries exclude fields with only unconfirmed, missing or unknown age information.
- Give the mobile label column enough room for Demographics. Separate primary and related articles from selected studies using the data.
- Label dates as Last evidence review. The scope of each review remains visible. The registry and evidence dates are unchanged from v6.

## v6.2
Shorter About text only. Registry and search behavior unchanged.

## v6.3

- Added a direct Contact email link in the header, accessible without scrolling. The footer contact and registry remain unchanged.

## v6.4

- Made the current search result count more prominent and dynamic (Showing X of Y datasets), with responsive layout on small screens.

