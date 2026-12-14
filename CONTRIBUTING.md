# Contributing

Fork the project, create a topic branch and open a pull request against main. No repository write access is needed. Describe the user-visible change, include a regression test and update both English and French labels. Use synthetic data only. Keep workflows on GitHub-hosted runners and pin every action to a full commit SHA.

Use Node.js 24 and run these checks from the root.

```sh
node --test
npm ci --prefix .github/tools --ignore-scripts
node .github/tools/validate.js
npm audit --prefix .github/tools --audit-level=high
```

The validator is development tooling only. The installed app has no third-party runtime packages. For device changes, test pairing, import, repeat import, restart and removal on a development Homey. Include firmware and test results. Never attach raw portal exports, session details, invoices or production screenshots.
