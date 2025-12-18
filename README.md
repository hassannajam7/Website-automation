# Website Automation – Cypress E2E Test Suites

End-to-end UI test automation for two real-world web apps, written in JavaScript with [Cypress](https://www.cypress.io/). Together the suites the suites cover **600+ test cases** across login, signup, dashboards, payments and multi-step forms, including positive, negative, edge-case, accessibility and responsive checks.

## Projects

| Project | App | What is covered | Tests |
| --- | --- | --- | --- |
| [Tomarket](Tomarket) | ToMarket web app | Sign-in page (UI, field validation, remember me, forgot password, keyboard navigation, security, responsive), admin authentication and distributor flows | ~45 |
| [SquashDaddy](SquashDaddy) | Squash Daddy – coaching & club management | Parent signup (multi-step with child profiles), login, and the full coach side: dashboard, inbox, athletes, schedule, programs, invoices, payouts, Stripe banner, API and accessibility checks | ~560 |

## Highlights

- **Structured suites:** tests grouped by page and feature, with separate positive, negative and edge-case blocks.
- **Session caching:** `cy.session()` logs in once and reuses the session across suites, which keeps runs fast.
- **Network checks:** `cy.intercept()` is used to assert on API calls and to simulate failures.
- **Accessibility and responsive checks:** keyboard navigation, labels and ARIA, plus mobile, tablet and desktop viewports.
- **No secrets in code:** credentials come from a gitignored `cypress.env.json`.

## Tech stack

Cypress 15 · JavaScript · `cypress-real-events` · `cypress-plugin-tab`

## Running the tests

Each folder is a standalone Cypress project:

```bash
cd Tomarket            # or SquashDaddy
npm install
cp cypress.env.example.json cypress.env.json   # then fill in test credentials
npm run cy:open        # interactive runner
npm test               # headless run
```

The same test cases are also available in Python with Playwright: [playwright-python-e2e-automation](https://github.com/hassannajam7/playwright-python-e2e-automation).
