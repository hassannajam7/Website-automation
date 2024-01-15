# ToMarket – Cypress Automation

End-to-end test suites for the ToMarket web app (staging), written with [Cypress](https://www.cypress.io/).

## Structure

```
cypress/e2e/
├── tomarket-testcases.cy.js   # Authentication, distributor and dashboard flows
└── tomarket-signin.cy.js      # Sign-in page tests
```

## Getting started

```bash
npm install
npm run cy:open   # interactive runner
npm test          # run everything headless
```

## Credentials

Logins are read from `cypress.env.json` (not committed). Copy `cypress.env.example.json` to `cypress.env.json` and fill in real values.
