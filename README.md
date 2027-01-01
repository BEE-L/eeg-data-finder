<div align="center">

<img src="mark.svg" alt="BEE-Lab" width="76">

# EEG Data Finder

**Find the right EEG dataset for your next research question.**

A lightweight web application for discovering publicly available EEG and related neurophysiology datasets for clinical neuroscience research.

**136 dataset releases** &nbsp;·&nbsp; **116 open routes** &nbsp;·&nbsp; **20 controlled-access routes**

**[Visit EEG Data Finder](https://bee-l.github.io/eeg-data-finder/)** · [Dataset registry](datasets.csv) · [Maintenance guide](MAINTENANCE.md)

</div>

---

## Explore

![EEG Data Finder preview, showing clinical archives with cohort, protocol, clinical data and access information](assets/preview.png)

EEG Data Finder brings scattered research datasets into one simple interface, so you can quickly discover existing cohorts, plan external validation, or identify data for a new study.

- **Find relevant populations:** Parkinsonism, dementia and MCI, epilepsy, healthy controls and other neurological conditions.
- **Filter by recording:** resting-state EEG, cognitive tasks, intracranial EEG and DBS-LFP, alongside recording setting and access.
- **Compare cohorts:** reported sample sizes, age and sex, diagnoses, recording protocols, clinical measures and original providers.
- **Go to the evidence:** source publications, documented reuse, access terms and cohort overlap.

## Using the website

Search by dataset, diagnosis or clinical measure, then open **Filters** to combine criteria to narrow the results. Advanced filters cover age group, study design, clinical fields and annotations. Select any values within one menu, then intersect with the next menu. Open a dataset’s details to check protocols, access requirements, source publications and related studies.

Try `PD EO UPDRS`, `raw clinical iEEG`, `healthy eyes open age`, `AD MCI` or `DBS`. No download or account is needed to browse the catalog. Individual data providers may require access approval.

Compare up to four releases across searches. The comparison reports documented participant overlap. It does not judge whether datasets are compatible or independent. The **Sort & export** menu offers sorting, sharing and CSV export. Share search preserves the current choices. Export CSV includes exact matches only. Unconfirmed candidates are shown separately. Local links require the same file path.

## A note on the data

The catalog includes externally available releases, including those requiring an application or data-use agreement. It does not host the EEG recordings or patient-level data. Releases may overlap, and a reported count may refer to people, recordings, files or sessions. Check the original sources, verification scope and access terms before analysis.

For details about review coverage and unresolved source checks, see [QA & evidence](QA.md).

## About this repository

This repository contains the source code for EEG Data Finder and the curated dataset registry that powers the website. The lightweight static interface is built with HTML, CSS and JavaScript. See [MAINTENANCE.md](MAINTENANCE.md) for how to contribute dataset records, rebuild the site, and run its tests.

## License and responsibility

The catalog data (`datasets.csv`, `annotations.csv`, `papers.json`, `routes.json`) are released under [CC0 1.0](LICENSE-DATA). The code is released under [MIT-0](LICENSE). You may use, change and share both without asking. Citation is appreciated but not required.

The original datasets and papers are not covered. Each keeps its own license and terms, set by its provider.

The catalog is provided as is, without warranty. It may contain errors or be out of date. To the extent the law allows, the author is not liable for its use. Users are responsible for checking every detail, license and access condition with the original source.

## Help improve the catalog

Use the dataset form under **Issues**, or email. To cite the catalog, see [CITATION.cff](CITATION.cff).

Know a relevant dataset, spotted a correction, or have a suggestion? I'd love to hear from you.

**Daniel Vered** · Data Scientist  
BEE-Lab · Tel Aviv Sourasky Medical Center (Ichilov)  
[vereddan@tlvmc.gov.il](mailto:vereddan@tlvmc.gov.il)

Built in collaboration with OpenAI Codex.

---

<sub>Release: v8.4 · [Changelog](CHANGELOG.md) · [Maintenance and updates](MAINTENANCE.md)</sub>

