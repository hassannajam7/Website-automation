# Squash Daddy – Cypress Automation

End-to-end test suites for the Squash Daddy web app (staging), written with [Cypress](https://www.cypress.io/).

## Structure

```
cypress/e2e/
├── signup-side/   # Parent signup flow and login page tests
├── coach-side/    # Coach dashboard: inbox, athletes, schedule, programs
└── parent-side/   # Parent dashboard tests (in progress)
```

## Getting started

```bash
npm install
npm run cy:open        # interactive runner
npm test               # run everything headless
npm run test:signup    # or test:coach / test:parent
```

The base URL can be overridden with `--env BASE_URL=<url>`.

## Credentials

Logins are read from `cypress.env.json` (not committed). Copy `cypress.env.example.json` to `cypress.env.json` and fill in real values.
