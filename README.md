# Project BAYANI

BAYANI is an independent, open-source household disaster preparedness toolkit for the Philippines. Version 0.1.0 is an early working prototype, not a government-authorized service or real-time emergency alert system.

## What works

- Responsive English / Filipino interface.
- Interactive go bag checklist persisted in browser storage.
- Local household plan with text export and clear controls.
- Concise preparedness guides linked to official Philippine sources.
- National 911 emergency dialing link and links to agency websites.
- Installable web app manifest and service worker for cached offline access after a successful initial online load.

The app sends no personal plan data to a backend and has no analytics. Browser data is **not encrypted**. Do not store private details on shared devices; maintain a paper backup.

## Run locally

No application dependencies or build step.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Offline support needs a secure context (HTTPS or localhost); opening index.html as a file does not enable it.

## Publish with GitHub Pages

1. Keep the existing MIT LICENSE in the repository.
2. Upload all the files and folders in this package's project root to the repository's main branch (do not upload the ZIP itself).
3. Open repository Settings → Pages. Select Deploy from a branch, main, / (root), then Save.
4. Open the published URL shown by GitHub and test it on a phone. Load once online, wait for the offline-ready status, then test offline. Do not place an actual emergency call as a test.

The GitHub Pages website is publicly accessible. Do not commit family plans, passwords, keys or other private information.

## Safety and limitations

- BAYANI does not dispatch responders or monitor real-time disasters.
- The app does not identify whether a location is safe. Follow current instructions from relevant local authorities.
- National hotline and guidance links were reviewed on 29 December 2026. External resources can change. Verify before deployment and review periodically.
- Browser storage and cache may be removed; offline availability is not guaranteed.
- Before promoting this as an operational community tool, seek review by disaster preparedness professionals, test on target devices, and verify local resources. No institutional endorsement is claimed.

## Sources

Preparedness reminders are original summaries of the following public government resources:

- [DILG-NCR: Unified 911](https://ncr.dilg.gov.ph/dilg-leads-nationwide-campaign-for-unified-911-emergency-hotline/)
- [Quezon City: preparing a go bag](https://quezoncity.gov.ph/qcitizen-guides/how-to-prepare-a-go-bag/)
- [Quezon City: earthquake preparedness](https://quezoncity.gov.ph/qcitizen-guides/what-to-do-during-earthquake/)
- [Quezon City: tropical cyclone preparedness](https://quezoncity.gov.ph/qcitizen-guides/what-to-do-during-tropical-cyclone/)
- [PAGASA: flood safety](https://www.pagasa.dost.gov.ph/index.php/learning-tools/floods)
- [Muntinlupa DDRM: evacuation awareness and training](https://ddrm.muntinlupacity.gov.ph/awareness-and-training/)

## Contributing

Use GitHub issues for bugs, accessibility concerns, terminology corrections and broken official sources. Provide a source link for safety-related changes. Never include personal emergency plans or other private information. See CONTRIBUTING.md.

This prototype has no demonstrated community adoption yet. Usage and impact should be evaluated honestly, not inferred from repository creation.

## License

MIT, as established in the project's existing repository. The linked government material is subject to its own applicable terms; no government photographs or logos are included.

## Automated checks

Run `node tests/smoke.cjs` for dependency-free logic checks with a simulated browser and service worker. These checks do not verify actual rendering, mobile browser support or real offline behavior. Complete `tests/manual-checklist.md` on a real device before community deployment.
