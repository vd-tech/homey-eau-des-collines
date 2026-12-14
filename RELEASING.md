# Maintainer checklist

1. Confirm required checks and review on main, verify repository administrator access, and limit the release environment to main. Keep the default Actions token read-only. Require approval of external workflow runs. Never put Homey credentials in CI.
2. Update app.json and package.json together in a reviewed pull request. Confirm no real customer data in files or history. Test the release on Homey Pro including a restart, multiple devices, French and English, Flow updates and invalid input.
3. Run **Draft release** from main after checks pass. Inspect the draft commit, changes, ZIP contents and SHA256SUMS. Verify the extracted package with the Homey CLI. Mark experimental releases as prereleases. Publish only after review.
4. App Store submission is separate. Confirm the permanent ID, brand rights, support and privacy details and current [store guidelines](https://apps.developer.homey.app/app-store/guidelines). Run `homey app validate --level publish` then `homey app publish` from the exact reviewed version on a trusted workstation. Use the developer portal to distribute a Test build before requesting certification. See [Homey publishing](https://apps.developer.homey.app/app-store/publishing).
5. If a release fails, stop promotion, document the affected version and ship a reviewed fix with a higher version. Never replace published tags.
