# BEE-Lab · EEG Finder v6.2

Download the standalone HTML and open it locally in a JavaScript-enabled browser. The package entry point is **index.html**. Search works offline. No analytics, accounts, patient records or EEG files are bundled. Provider links require internet. Contact [Daniel Vered](mailto:vereddan@tlvmc.gov.il) for corrections.

Search for a dataset ID, PD clinical scores, healthy eyes open age, AD MCI or DBS. Options within each menu combine with OR. Menus and search combine with AND. Largest first sorts reported cohort values, including explicitly marked proxies and estimates. Check units before comparing.

**Before analysis** open Details & sources. Confirm current access, version, group definitions and instrument coverage with the provider. Dataset citation dashboards count mentions under their own rules. The selected reuse links are studies with evidence of actual use. Cite original creators and relevant studies.

## Maintenance

Edit datasets.csv, the sole release registry. Preserve unique IDs and explicit units. Blank values indicate uncertainty. Include the original provider, reference type, family, access requirements, date and verification scope. Check article methods before adding reuse. Mark unclear releases pending. The build only shows listed releases. Review derived labels in app.js and facets.js whenever changing a record. Update link-checks.csv with the next route review.

Run `python build.py` in the package directory. Open index.html. Run `python test.py index.html` with Playwright and Chromium installed. BROWSER may specify the browser executable. Regression counts reflect this snapshot and need updating with catalog changes. Screenshots are generated locally.

This package is a private review copy. No publication or hosting configuration is included. Private repository access does not guarantee private Pages visibility.
