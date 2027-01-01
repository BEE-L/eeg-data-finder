# Maintenance and updates

This guide is for maintaining EEG Data Finder. The catalog is a static website; it requires no server, account system, or database. The release registry is [`datasets.csv`](datasets.csv). Structured fields and citations are maintained separately in [`annotations.csv`](annotations.csv) and [`papers.json`](papers.json). Do not edit the generated HTML by hand.

## 1. Find and verify a candidate dataset

- Search original repositories and dataset descriptors. Confirm that an external EEG, iEEG or DBS-LFP release actually exists and identify the exact version and access route.
- Include open and documented controlled-access releases, not unpublished, unavailable, privately held or author-restricted data. Place unresolved leads in the registry as pending rather than displaying them.
- Confirm ownership/institution, acquisition setting, modality and protocol (eyes open, eyes closed, task, etc.), reported counts and group definitions. Distinguish participants, recordings, visits, files, snippets and seizures.
- Record demographic and clinical fields only when supported by the provider or paper. Mark unknowns as unknown; do not assume a value of zero.
- Check whether the release overlaps existing cohorts (author, site, dates, version and documented derivatives). Use the existing family/overlap fields and caveats. Do not treat releases as independent cohorts without evidence.
- Link the original data provider and descriptor paper; label related articles and selected reuse separately. Link publication/citation counts only where the provider actually reports them, with date and scope. A citation is not proof of reuse or quality.
- Document the review date and scope. Where links are blocked or the content is unverified, retain a clear caveat and never imply a waveform-level audit.

## 2. Update the registry

1. Open `datasets.csv` and follow its existing schema and controlled labels. Preserve unique IDs, explicit units and the original source URLs.
2. Update status, access, sources, evidence, clinical/demographic fields, family and overlap notes, verification and date as appropriate.
3. Record release changes in `CHANGELOG.md`, provider route results in the registry and significant limitations in `QA.md`. A blocked automated URL check alone does not mean the data are unavailable.
4. Update the review release, counts and changelog. The README snapshot and test expectations should match the new listed-release count.
5. Review `app.js` and `facets.js` if introducing new values that affect search or filters.

**Data safety:** only public-source dataset-level metadata belongs here. Never commit recordings, participant identifiers, private clinical values, internal lab files, access tokens or credentials. No external outreach or permission changes are needed to add verified public metadata.

### Structured evidence

Maintain one annotations.csv row per listed ID. Keep multi-value labels separated with ` | `. Supply age_basis and design_basis for each classification. Use ranges or named age groups, never means. Clinical fields require field-level evidence. Keep study-only mentions in field_mentions. Document column definitions, scope, exact peer or mirror relationships, units and processing. Use Not assessed when evidence is insufficient. Recheck clinical classifications against the release version on every update.

medication_state describes how the recordings were made, not which scores were collected. owner_request records a condition the data owner asks for. size_note is the full pinned release, including derivatives and source files, summed from file sizes in the official OpenNeuro and NEMAR GitHub repositories. routes.json also holds the bytes of each download package. owner_source records where a team credit comes from. Write Institution unconfirmed when no source states it.

Maintain papers.json by original URL. Preserve title, year, authors, journal or preprint source, DOI and reliable issue details and metadata provenance. Match title and DOI before adding a link. Keep paper role and evidence of reuse in datasets.csv.

## 3. Build and test

From the repository root:

```bash
python build.py
```

The build reads both CSVs and papers.json and embeds the site source into `index.html`. It is self-contained and opens locally. The current build checks for unique registry IDs and excluded releases.

With Python, Playwright and Chromium installed:

```bash
python -m pip install playwright
python -m playwright install chromium
python smoke.py
python -m unittest test_eeg_plan
```

For v8.4 use smoke.py for Chromium and cross_browser.py for Firefox and WebKit. The older test.py and compare_test.py cover the previous interface. If using a different installed Chromium binary, set the `BROWSER` environment variable. The test suite includes snapshot-specific counts; update those expectations deliberately with each new registry version, rather than weakening them. Tests generate screenshots in the working directory.

Before committing, also test at desktop and phone widths:
- Search by PD, dementia/MCI, EEG, iEEG, DBS-LFP, clinical scores and dataset ID.
- Multi-select unions within a facet, intersections across facets, largest-first sorting, details, About, and reset.
- Check displayed sample units and source links against CSV records, no horizontal overflow or JavaScript errors, and that the contact link is correct.
- Confirm `index.html` was rebuilt from the current registry and that only intended files changed.

## 4. Commit and release

Commit changes coherently: updated registry, generated HTML, relevant source/tests and review documentation. Prefer a reviewed change set; do not mix in unrelated workspace files. If a published version exists, verify its live URL after deployment.

The repository is public. Keep unapproved work in a separate preview until the owner authorizes release.

Questions or corrections: [vereddan@tlvmc.gov.il](mailto:vereddan@tlvmc.gov.il).

