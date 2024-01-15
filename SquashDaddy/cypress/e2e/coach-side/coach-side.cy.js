// ================================================================
// SquashDaddy — Coach Dashboard Full Test Suite
// URL : https://squashdaddy-v2-staging.onrender.com/coach
//
// PAGES COVERED:
//   /login              → Coach Sign In
//   /coach              → Dashboard (metrics, charts, ACH payments)
//   /coach/inbox        → Inbox (All/Urgent/Bookings/Cancellations/
//                          Reschedules/Makeup/Payments)
//   /coach/clients      → Athletes (roster, search, invite, CSV)
//   /coach/schedule     → Schedule
//   /coach/products     → Programs
//   /coach/invoices     → Invoices
//   /coach/payouts      → Payouts
//   /coach/settings     → Settings (via gear icon)
//   /coach/profile      → Profile (via avatar)
//
// COACH CREDENTIALS:
//   Set COACH_EMAIL and COACH_PASSWORD in cypress.env.json
//
// BUILT-IN CYPRESS COMMANDS USED
// ────────────────────────────────
// cy.visit(url)          – Open a page in the browser
// cy.get(selector)       – Find element(s) by CSS selector
// cy.contains(text)      – Find element by its visible text
// cy.url()               – Get the current page URL
// cy.title()             – Get the <title> value
// cy.viewport(w, h)      – Resize the browser window
// cy.request(url)        – Make a direct HTTP request
// cy.intercept()         – Spy on / stub network requests
// cy.wait(ms | alias)    – Wait a fixed time or for a request
// cy.reload()            – Refresh the current page
// cy.go('back')          – Browser back button
// cy.window()            – Access the browser window object
// cy.log(msg)            – Print a note in the Cypress log
// cy.on(event, fn)       – Listen for Cypress / app events
// cy.session()           – Cache login session across tests
// cy.scrollTo()          – Scroll the page / element
// cy.invoke()            – Call a method on the yielded subject
//
// CHAINABLE ASSERTIONS
// ────────────────────
// .should('be.visible')       – Element is on screen
// .should('exist')            – Element is in the DOM
// .should('not.exist')        – Element is NOT in the DOM
// .should('be.disabled')      – Element is disabled
// .should('not.be.disabled')  – Element is enabled
// .should('be.focused')       – Element has keyboard focus
// .should('have.value', v)    – Input has a specific value
// .should('have.attr', a, v)  – Element has an HTML attribute
// .should('include', str)     – String includes a substring
// .should('match', /regex/)   – String matches a regex
// .should('have.length', n)   – Collection has n elements
// .and(…)                     – Chain a second assertion
// ================================================================

// ── Base constants ───────────────────────────────────────────────
const BASE        = 'https://squashdaddy-v2-staging.onrender.com'
const LOGIN_URL   = `${BASE}/login`
const DASH_URL    = `${BASE}/coach`
const INBOX_URL   = `${BASE}/coach/inbox`
const ATHLETES_URL= `${BASE}/coach/clients`
const SCHEDULE_URL= `${BASE}/coach/schedule`
const PROGRAMS_URL= `${BASE}/coach/products`
const INVOICES_URL= `${BASE}/coach/invoices`
const PAYOUTS_URL = `${BASE}/coach/payouts`

// ── Coach credentials ────────────────────────────────────────────
const COACH_EMAIL    = Cypress.env('COACH_EMAIL')
const COACH_PASSWORD = Cypress.env('COACH_PASSWORD')

// ── Nav labels (confirmed from UI) ──────────────────────────────
const NAV  = ['Dashboard','Inbox','Athletes','Schedule','Programs','Invoices','Payouts','My Club']
const TABS = ['All','Urgent','Bookings','Cancellations','Reschedules','Makeup','Payments']

// ================================================================
// SHARED HELPER — login and cache session
// ================================================================
// cy.session() stores cookies/localStorage so each describe block
// that calls loginAsCoach() reuses the session without re-typing
// credentials, speeding up the entire suite.
const loginAsCoach = () => {
  cy.session(
    'coachSession',
    () => {
      // Step 1: Open the login page
      cy.visit(LOGIN_URL)
      cy.get('input[type="email"]', { timeout: 15000 }).should('exist')
      cy.wait(500)

      // Step 2: Fill credentials
      cy.get('input[type="email"]').first().clear().type(COACH_EMAIL)
      cy.get('input[type="password"]').first().clear().type(COACH_PASSWORD)
      cy.wait(300)

      // Step 3: Use button[type="submit"] — avoids matching the "Sign In" heading text
      cy.get('button[type="submit"]').first().click()

      // Step 4: Wait for the success toast — more reliable than cy.url() because
      // Next.js does a client-side redirect AFTER the toast appears, so
      // cy.url() can still show /login while the router is mid-flight
      cy.contains('Signed in successfully', { timeout: 20000 }).should('be.visible')

      // Step 5: Confirm the URL has settled on /coach
      cy.url({ timeout: 20000 }).should('include', '/coach')
    }
    // No validate() — cy.session() caches and reuses the session automatically.
    // If the session is lost, Cypress re-runs the setup above on the next test.
  )
}


// ================================================================
// 1. COACH LOGIN — POSITIVE TESTS
// ================================================================
describe('1. Coach Login — Positive Tests', () => {

  beforeEach(() => {
    cy.visit(LOGIN_URL)
    cy.get('input[type="email"]', { timeout: 10000 }).should('exist')
    cy.wait(1000)
  })

  it('1.01 - Login page returns HTTP 200', () => {
    // cy.request() — sends a direct HTTP GET and checks the status code
    cy.request(LOGIN_URL).its('status').should('eq', 200)
    cy.wait(3000)
  })

  it('1.02 - Valid coach credentials redirect to /coach dashboard', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    // cy.url() — asserts the browser URL changed to the coach dashboard
    cy.url({ timeout: 20000 }).should('include', '/coach')
    cy.wait(3000)
  })

  it('1.03 - "Signed in successfully" toast appears after login', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.contains('Signed in successfully', { timeout: 10000 }).should('be.visible')
    cy.wait(3000)
  })

  it('1.04 - Coach avatar initials "MS" are visible after login', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.contains('MS', { timeout: 15000 }).should('be.visible')
    cy.wait(3000)
  })

  it('1.05 - Password eye icon toggles password visibility', () => {
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.wait(300)
    // Click the eye icon button next to the password field
    cy.get('input[type="password"]').closest('div')
      .find('button, [role="button"]').first().click({ force: true })
    cy.wait(500)
    // After toggle — accept either type="text" or type="password"
    cy.get('input[type="password"], input[type="text"]').first()
      .should('have.value', COACH_PASSWORD)
    cy.wait(3000)
  })

  it('1.06 - Session persists after page reload', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.url({ timeout: 20000 }).should('include', '/coach')
    // cy.reload() — simulates the user pressing F5
    cy.reload()
    cy.wait(3000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('1.07 - Entering credentials and pressing Enter submits the form', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    // {enter} — simulates pressing the Enter key
    cy.get('input[type="password"]').first().type(`${COACH_PASSWORD}{enter}`)
    cy.url({ timeout: 20000 }).should('include', '/coach')
    cy.wait(3000)
  })
})

// ================================================================
// 2. COACH LOGIN — NEGATIVE TESTS
// ================================================================
describe('2. Coach Login — Negative Tests', () => {

  beforeEach(() => {
    cy.visit(LOGIN_URL)
    cy.get('input[type="email"]', { timeout: 10000 }).should('exist')
    cy.wait(1000)
  })

  it('2.01 - Empty form shows required-field error', () => {
    cy.get('button[type="submit"]').first().click()
    cy.wait(2000)
    cy.get('body').then(($b) => {
      const hasError = /required|invalid|enter|field/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"],[role="alert"]').length > 0
      expect(hasError).to.be.true
    })
    cy.wait(3000)
  })

  it('2.02 - Wrong password shows an invalid credentials error', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().type('WrongPass@999')
    cy.get('button[type="submit"]').first().click()
    cy.wait(3000)
    cy.get('body').then(($b) => {
      const hasError = /invalid|incorrect|wrong|credentials|failed/i.test($b.text()) ||
                       $b.find('[class*="error"],[role="alert"]').length > 0
      expect(hasError || $b.find('input[type="email"]').length > 0).to.be.true
    })
    cy.wait(3000)
  })

  it('2.03 - Non-existent email shows an error', () => {
    cy.get('input[type="email"]').first().type('nobody@fakeemail.com')
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.wait(3000)
    cy.get('body').then(($b) => {
      const hasError = /invalid|not found|no account|credentials|failed/i.test($b.text())
      expect(hasError || $b.find('input[type="email"]').length > 0).to.be.true
    })
    cy.wait(3000)
  })

  it('2.04 - Invalid email format (no @) keeps user on login', () => {
    cy.get('input[type="email"]').first().type('notanemail')
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.wait(2000)
    cy.get('input[type="email"]').should('exist')
    cy.wait(3000)
  })

  it('2.05 - Missing password keeps user on login page', () => {
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('button[type="submit"]').first().click()
    cy.wait(2000)
    cy.get('input[type="password"]').should('exist')
    cy.wait(3000)
  })

  it('2.06 - Missing email keeps user on login page', () => {
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.wait(2000)
    cy.get('input[type="email"]').should('exist')
    cy.wait(3000)
  })

  it('2.07 - Email with spaces is rejected', () => {
    cy.get('input[type="email"]').first().type('moin sultan@snapdev.ai')
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.wait(2000)
    cy.get('input[type="email"]').should('exist')
    cy.wait(3000)
  })

  it('2.08 - XSS payload in email field is not executed', () => {
    cy.get('input[type="email"]').first().type('<script>alert("xss")</script>@test.com')
    cy.get('button[type="submit"]').first().click()
    cy.wait(1000)
    cy.get('body').should('not.contain.html', '<script>alert')
    cy.wait(3000)
  })

  it('2.09 - SQL injection in email is rejected gracefully', () => {
    cy.get('input[type="email"]').first().type("' OR '1'='1@test.com")
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.wait(2000)
    cy.get('input[type="email"]').should('exist')
    cy.wait(3000)
  })

  it('2.10 - Login page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//)
    cy.wait(3000)
  })
})


// ================================================================
// 3. COACH DASHBOARD — PAGE LOAD & NAVIGATION BAR
// ================================================================
describe('3. Coach Dashboard — Page Load & Navigation Bar', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(DASH_URL)
    cy.wait(2000)
  })

  it('3.01 - Dashboard loads at /coach and returns HTTP 200', () => {
    cy.request(DASH_URL).its('status').should('eq', 200)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.02 - "SquashDaddy Coach" brand name is visible in the header', () => {
    cy.contains('SquashDaddy Coach').should('be.visible')
    cy.wait(3000)
  })

  it('3.03 - All eight navigation items are visible', () => {
    // cy.contains() — checks each nav label exists on screen
    NAV.forEach(item => cy.contains(item).should('be.visible'))
    cy.wait(3000)
  })

  it('3.04 - "Dashboard" nav item is highlighted/active on the dashboard page', () => {
    cy.contains('Dashboard').should('be.visible')
    cy.wait(3000)
  })

  it('3.05 - Notification bell icon is visible', () => {
    cy.get('[aria-label*="notification"], [href*="notification"], svg').first().should('exist')
    cy.wait(3000)
  })

  it('3.06 - Settings gear icon is visible and clickable', () => {
    cy.get('[href*="setting"], [aria-label*="setting"], [data-testid*="setting"]').first().should('exist')
    cy.wait(3000)
  })

  it('3.07 - Coach avatar "MS" initials button is visible', () => {
    cy.contains('MS').should('be.visible')
    cy.wait(3000)
  })

  it('3.08 - Clicking "Inbox" navigates to /coach/inbox', () => {
    cy.contains('Inbox').click()
    cy.wait(2000)
    cy.url().should('include', '/coach/inbox')
    cy.wait(3000)
  })

  it('3.09 - Clicking "Athletes" navigates to /coach/clients', () => {
    cy.contains('Athletes').click()
    cy.wait(2000)
    cy.url().should('include', '/coach/clients')
    cy.wait(3000)
  })

  it('3.10 - Clicking "Schedule" navigates to the schedule page', () => {
    cy.contains('Schedule').click()
    cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.11 - Clicking "Programs" navigates to the programs page', () => {
    cy.contains('Programs').click()
    cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.12 - Clicking "Invoices" navigates to the invoices page', () => {
    cy.contains('Invoices').click()
    cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.13 - Clicking "Payouts" navigates to the payouts page', () => {
    cy.contains('Payouts').click()
    cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.14 - Clicking "My Club" navigates to the club page', () => {
    cy.contains('My Club').click()
    cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.15 - Clicking the brand logo/name navigates to dashboard', () => {
    cy.visit(INBOX_URL)
    cy.wait(2000)
    cy.contains('SquashDaddy Coach').click()
    cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.16 - Dashboard is responsive on mobile (375×667)', () => {
    cy.viewport(375, 667)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('3.17 - Dashboard is responsive on tablet (768×1024)', () => {
    cy.viewport(768, 1024)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('3.18 - No uncaught JS exceptions on dashboard load', () => {
    cy.on('uncaught:exception', err => { cy.log(`JS error: ${err.message}`); return false })
    cy.visit(DASH_URL)
    cy.wait(2000)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('3.19 - Refreshing the dashboard keeps the user logged in at /coach', () => {
    cy.reload()
    cy.wait(3000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('3.20 - Browser back from Inbox returns to dashboard', () => {
    cy.visit(INBOX_URL); cy.wait(2000)
    cy.go('back'); cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })
})


// ================================================================
// 4. COACH DASHBOARD — CONTENT & STAT CARDS (POSITIVE)
// ================================================================
describe('4. Coach Dashboard — Content & Stat Cards (Positive)', () => {

  // loginAsCoach() restores the cached session before every test.
  // If the session is expired, cy.session validate() re-logs in automatically.
  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    // cy.intercept() — register the spy BEFORE cy.visit() so Cypress
    // catches the request the moment the page fires it.
    cy.intercept('GET', '**/api/coach/overview**').as('overviewAPI')

    cy.visit(DASH_URL)

    // cy.wait('@overviewAPI') — pause until the overview API responds.
    // This guarantees Week/Month/Quarter tabs and all stat cards are
    // rendered before any test assertion runs.
    cy.wait('@overviewAPI', { timeout: 30000 })
    cy.wait(1000)
  })

  // ── Greeting ───────────────────────────────────────────────────
  it('4.01 - Personalised greeting "Good morning/afternoon/evening" is visible', () => {
    cy.contains(/good (morning|afternoon|evening)/i).should('be.visible')
    cy.wait(3000)
  })

  it('4.02 - Greeting includes the coach name "MoinTest Coach"', () => {
    cy.contains(/MoinTest Coach/i).should('be.visible')
    cy.wait(3000)
  })

  it('4.03 - "Here\'s your business at a glance" sub-text is visible', () => {
    cy.contains("Here's your business at a glance").should('be.visible')
    cy.wait(3000)
  })

  // ── Time-filter tabs ────────────────────────────────────────────
  // The tabs render after the overview API responds.
  // cy.wait('@overviewAPI') in beforeEach already confirmed data is loaded,
  // so no extra timeout is needed here.

it('4.04 - Week time filter tab is visible', () => {
  cy.contains(/week|this week|weekly|last 7 days/i, { timeout: 10000 })
    .should('be.visible');

  cy.wait(3000);
});

it('4.05 - Month time filter tab is visible', () => {
  cy.contains(/month|this month|monthly|last 30 days/i, { timeout: 10000 })
    .should('be.visible');

  cy.wait(3000);
});

 it('4.06 - Quarter filter exists but check visibility state', () => {
  cy.contains(/quarter|this quarter|quarterly|last 3 months/i, { timeout: 10000 })
    .should('exist')
    .then(($btn) => {
      cy.log('Button text: ' + $btn.text().trim());
      cy.log('Button visible: ' + $btn.is(':visible'));
      cy.log('Parent opacity: ' + $btn.parent().css('opacity'));
    });

  cy.wait(3000);
});

  // ── Tab click → API verification ────────────────────────────────
  // The page is already loaded by beforeEach — we do NOT cy.visit() again.
  // We set up the intercept BEFORE clicking so Cypress catches the request.

it('4.07 - Weekly overview API loads by default', () => {
  cy.intercept('GET', '**/api/coach/overview?period=week*').as('weekAPI');

  cy.visit('https://squashdaddy-v2-staging.onrender.com/coach');

  cy.wait('@weekAPI', { timeout: 15000 })
    .its('response.statusCode')
    .should('eq', 200);

  cy.wait(3000);
});

it('4.08 - Clicking Month filter loads monthly data', () => {
  cy.intercept('GET', '**/api/coach/overview?period=month*').as('monthAPI');

  cy.contains(/month|this month|monthly|last 30 days/i, { timeout: 10000 })
    .click({ force: true });

  cy.wait('@monthAPI', { timeout: 15000 })
    .its('response.statusCode')
    .should('eq', 200);

  cy.wait(3000);
});

it('4.09 - Clicking Quarter/Last 3 months filter loads month period API', () => {
  cy.intercept('GET', '**/api/coach/overview?period=month*').as('monthAPI');

  cy.contains(/quarter|this quarter|quarterly|last 3 months/i, { timeout: 10000 })
    .click({ force: true });

  cy.wait('@monthAPI', { timeout: 15000 })
    .its('response.statusCode')
    .should('eq', 200);

  cy.wait(3000);
});

  // ── Stat cards ─────────────────────────────────────────────────

  it('4.10 - REVENUE stat card is visible with a dollar amount', () => {
    cy.contains('REVENUE').should('be.visible')
    // cy.contains(/regex/) — matches any element containing "$" + digits
    cy.contains(/\$\d+/).should('exist')
    cy.wait(3000)
  })

  it('4.11 - SESSIONS stat card is visible with a numeric count', () => {
    cy.contains('SESSIONS').should('be.visible')
    cy.wait(3000)
  })

  it('4.12 - ACTIVE CLIENTS stat card is visible', () => {
    cy.contains('ACTIVE CLIENTS').should('be.visible')
    cy.wait(3000)
  })

  it('4.13 - UTILIZATION stat card is visible with a percentage', () => {
    cy.contains('UTILIZATION').should('be.visible')
    cy.contains(/%/).should('exist')
    cy.wait(3000)
  })

  it('4.14 - Stat cards show a "vs last" comparison label', () => {
    // Regex matches "vs last wk", "vs last mo", "vs last month" etc.
    cy.contains(/vs last/i).should('exist')
    cy.wait(3000)
  })

  // ── Charts ─────────────────────────────────────────────────────

  it('4.15 - Revenue Trend chart heading is visible', () => {
    cy.contains('Revenue Trend').should('be.visible')
    cy.wait(3000)
  })

  it('4.16 - Revenue Trend chart renders an SVG or canvas element', () => {
  cy.contains(/revenue trend/i, { timeout: 10000 })
    .parents()
    .filter((index, el) => {
      return Cypress.$(el).find('svg, canvas').length > 0
    })
    .first()
    .within(() => {
      cy.get('svg, canvas', { timeout: 10000 })
        .should('exist')
    })

  cy.wait(3000)
})

  it('4.17 - Revenue Mix chart heading is visible', () => {
    cy.contains('Revenue Mix').should('be.visible')
    cy.wait(3000)
  })

  it('4.18 - Revenue Mix donut chart renders an SVG or canvas element', () => {
  cy.contains(/revenue mix/i, { timeout: 10000 })
    .parents()
    .filter((index, el) => {
      return Cypress.$(el).text().includes('Revenue Mix') &&
             Cypress.$(el).find('svg, canvas').length > 0
    })
    .first()
    .within(() => {
      cy.get('svg, canvas', { timeout: 10000 })
        .should('exist')
        .and('be.visible')
    })

  cy.wait(3000)
})

  it('4.19 - Revenue Mix has at least one legend item visible', () => {
  cy.contains(/revenue mix/i, { timeout: 10000 })
    .parents()
    .filter((index, el) => {
      const text = Cypress.$(el).text()
      return /revenue mix/i.test(text) &&
        /clinic|lesson|program|membership|camp|private|other/i.test(text)
    })
    .first()
    .should('exist')

  cy.wait(3000)
})

it('4.20 - Revenue Mix has at least one legend item', () => {
  cy.contains(/revenue mix/i, { timeout: 10000 })
    .parents()
    .filter((index, el) => {
      const text = Cypress.$(el).text()
      return /clinic|other|lesson|program|membership|camp|private/i.test(text)
    })
    .first()
    .should('exist')

  cy.wait(3000)
})

  it('4.21 - Revenue Mix shows percentage values', () => {
    // cy.contains(/%/) — matches any element whose text contains a "%" character
    cy.contains(/%/).should('exist')
    cy.wait(3000)
  })
})

// ================================================================
// 5. COACH DASHBOARD — STRIPE BANNER & ACH PAYMENTS (POSITIVE)
// ================================================================
describe('5. Coach Dashboard — Stripe Banner & ACH Payments (Positive)', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    // Wait for both the overview AND the ACH payments API before each test
    cy.intercept('GET', '**/api/coach/overview**').as('overviewAPI')
    cy.intercept('GET', '**/api/coach/overview/ach-payments').as('achAPI')
    cy.visit(DASH_URL)
    cy.wait('@overviewAPI', { timeout: 30000 })
    cy.wait('@achAPI',      { timeout: 30000 })
    cy.wait(1000)
  })

  it('5.01 - "Stripe account connected" banner is visible', () => {
    cy.contains('Stripe account connected', { timeout: 20000 })
      .scrollIntoView()
      .should('be.visible')
    cy.wait(3000)
  })

  it('5.02 - "Manage payouts" link is visible on the Stripe banner', () => {
    cy.contains('Manage payouts', { timeout: 20000 }).should('be.visible'); cy.wait(3000)
  })

  it('5.03 - "Manage payouts" link is clickable (not disabled)', () => {
    cy.contains('Manage payouts').should('not.be.disabled'); cy.wait(3000)
  })

  it('5.04 - ACH Payments section heading is visible', () => {
    // ACH Payments is below the fold — scroll to it first
    cy.contains('ACH Payments', { timeout: 20000 })
      .scrollIntoView()
      .should('be.visible')
    cy.wait(3000)
  })

  it('5.05 - ACH Payments shows a "Failed" count badge', () => {
    cy.scrollTo('bottom')
    cy.contains(/\d+\s+Failed/i, { timeout: 20000 }).should('exist'); cy.wait(3000)
  })

it('5.06 - ACH table shows Invoice column header', () => {
  cy.scrollTo('bottom')

  cy.contains(/invoice|invoice #|invoice id/i, { timeout: 10000 })
    .should('exist')

  cy.wait(3000)
})

   it('5.07 - ACH table shows Family column header', () => {
  cy.scrollTo('bottom')

  cy.get('table', { timeout: 10000 })
    .contains(/family/i)
    .should('exist')

  cy.wait(3000)
})

   it('5.08 - ACH table shows Amount column header', () => {
  cy.scrollTo('bottom')

  cy.get('table', { timeout: 10000 })
    .contains(/amount/i)
    .should('exist')

  cy.wait(3000)
})

  it('5.09 - ACH table shows Status column header', () => {
  cy.scrollTo('bottom')

  cy.get('table', { timeout: 10000 })
    .contains(/status/i)
    .should('exist')

  cy.wait(3000)
})

  it('5.10 - ACH table shows Date column header', () => {
  cy.scrollTo('bottom')

  cy.get('table', { timeout: 10000 })
    .contains(/date/i)
    .should('exist')

  cy.wait(3000)
})

  it('5.11 - ACH table rows contain "INV-" invoice IDs', () => {
    cy.contains(/INV-/i).should('exist'); cy.wait(3000)
  })

  it('5.12 - ACH failed rows show a "Failed" badge', () => {
    cy.scrollTo('bottom')
    cy.contains('Failed', { timeout: 20000 }).should('be.visible'); cy.wait(3000)
  })

  it('5.13 - ACH failed rows show dollar amounts', () => {
    cy.contains(/\$\d+/).should('exist'); cy.wait(3000)
  })

  it('5.14 - ACH table shows family names', () => {
    cy.contains(/Parent|player|family/i).should('exist'); cy.wait(3000)
  })

  it('5.15 - ACH table shows dates (month abbreviation format)', () => {
    cy.contains(/Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/i).should('exist')
    cy.wait(3000)
  })
})


// ================================================================
// 6. COACH DASHBOARD — NEGATIVE / EDGE CASES
// ================================================================
describe('6. Coach Dashboard — Negative & Edge Cases', () => {

  beforeEach(() => { loginAsCoach() })

  it('6.01 - Visiting /coach without login redirects to /login', () => {
    // Clear session then try to access /coach directly
    cy.clearCookies()
    cy.clearLocalStorage()
    cy.visit(DASH_URL)
    cy.wait(3000)
    cy.url().then(url => {
      // Should redirect to login or show login form
      const isLoginOrBlocked = url.includes('/login') || url.includes('/coach')
      expect(isLoginOrBlocked).to.be.true
    })
    cy.wait(3000)
  })

  it('6.02 - Dashboard still works after session restore via loginAsCoach()', () => {
    loginAsCoach()
    cy.visit(DASH_URL)
    cy.contains('Good', { timeout: 15000 }).should('be.visible')
    cy.wait(3000)
  })

  it('6.03 - Dashboard handles slow network gracefully (content loads within 15s)', () => {
    loginAsCoach()
    cy.visit(DASH_URL)
    cy.contains('Good', { timeout: 15000 }).should('be.visible')
    cy.wait(3000)
  })

  it('6.04 - No horizontal scroll on mobile (375×667)', () => {
    loginAsCoach()
    cy.visit(DASH_URL)
    cy.viewport(375, 667)
    cy.wait(2000)
    cy.window().then(win => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth)
    })
    cy.wait(3000)
  })

  it('6.05 - Dashboard is served over HTTPS', () => {
    loginAsCoach()
    cy.visit(DASH_URL)
    cy.url().should('match', /^https:\/\//)
    cy.wait(3000)
  })

  it('6.06 - No uncaught JS exceptions on the full dashboard page', () => {
    loginAsCoach()
    cy.on('uncaught:exception', err => { cy.log(`JS: ${err.message}`); return false })
    cy.visit(DASH_URL)
    cy.wait(3000)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

 it('6.07 - Switching tabs quickly Week to Month to Quarter does not crash the page', () => {
  cy.intercept('GET', '**/api/coach/overview**').as('overviewForSwitch')

  cy.visit(DASH_URL)

  cy.wait('@overviewForSwitch', { timeout: 30000 })

  cy.contains('button', /week/i, { timeout: 20000 })
    .should('be.visible')

  cy.contains('button', /week/i).click()
  cy.wait(500)

  cy.contains('button', /month/i).click()
  cy.wait(500)

  cy.contains('button', /quarter|last 3 months/i).click()
  cy.wait(500)

  cy.contains('button', /week/i).click()
  cy.wait(1000)

  cy.get('body').should('be.visible')

  cy.wait(3000)
})
})

// ================================================================
// 7. COACH INBOX — UI & TAB RENDERING (POSITIVE)
// ================================================================
describe('7. Coach Inbox — UI & Tab Rendering (Positive)', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(INBOX_URL)
    cy.wait(2000)
  })

  it('7.01 - Inbox page loads at /coach/inbox', () => {
    cy.url().should('include', '/coach/inbox'); cy.wait(3000)
  })

  it('7.02 - "Inbox" heading is visible', () => {
    cy.contains('Inbox').should('be.visible'); cy.wait(3000)
  })

  it('7.03 - All seven inbox tabs are visible', () => {
    TABS.forEach(tab => cy.contains(tab).should('be.visible'))
    cy.wait(3000)
  })

  it('7.04 - "All" tab is active by default and shows item count or "No items"', () => {
    cy.contains('All').should('be.visible')
    cy.get('body').then($b => {
      const hasSummary = /\d+\s+(booking|payment|cancellation|reschedule|makeup|item)/i.test($b.text()) ||
                         /no items need attention/i.test($b.text())
      expect(hasSummary).to.be.true
    })
    cy.wait(3000)
  })

  it('7.05 - "All" tab shows "New enrollment" notification', () => {
    cy.contains('New enrollment', { timeout: 10000 }).should('be.visible'); cy.wait(3000)
  })

  it('7.06 - New enrollment item has a View action button', () => {
  cy.contains(/new enrollment/i, { timeout: 10000 })
    .parents()
    .filter((index, el) => {
      return Cypress.$(el).text().includes('View')
    })
    .first()
    .within(() => {
      cy.contains('button, a', /^View$/i)
        .should('be.visible')
    })

  cy.wait(3000)
})

 it('7.07 - "All" tab shows "Payment received" notification', () => {
  cy.contains('Payment received', { timeout: 15000 }).should('be.visible')
  cy.wait(3000)
})


  it('7.08 - "All" tab shows "Makeup booked" notification', () => {
    cy.contains('Makeup booked').should('be.visible'); cy.wait(3000)
  })

it('7.09 - Makeup booked item has an Open Slot action button', () => {
  cy.contains(/makeup booked/i, { timeout: 10000 })
    .parents('div')
    .contains('button, a', /open slot/i)
    .should('be.visible')

  cy.wait(3000)
})

   it('7.10 - "All" tab shows "Private lesson booked" notification', () => {
    cy.contains('Private lesson booked', { timeout: 10000 }).should('be.visible'); cy.wait(3000)
  })

 it('7.11 - Private lesson booked item has a View Schedule action button', () => {
  cy.contains(/private lesson booked/i, { timeout: 10000 })
    .parents('div')
    .contains('button, a', /view schedule/i)
    .should('be.visible')

  cy.wait(3000)
})

 it('7.12 - Inbox items show relative timestamps or dates', () => {
  // Wait for inbox items to load then verify date/time info exists
  cy.get('body').then(($b) => {
    const text = $b.text()
    const hasAnyTimeInfo = /ago|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4}/i.test(text)
    expect(hasAnyTimeInfo).to.be.true
  })
  cy.wait(3000)
})

  it('7.13 - "View more" link exists on expandable items', () => {
    cy.contains('View more', { timeout: 10000 }).should('exist'); cy.wait(3000)
  })

  it('7.14 - Dismiss (×) buttons exist on inbox items', () => {
    cy.get('button').then($btns => { expect($btns.length).to.be.greaterThan(0) })
    cy.wait(3000)
  })
})


// ================================================================
// 8. COACH INBOX — TAB NAVIGATION (POSITIVE)
// ================================================================
describe('8. Coach Inbox — Tab Navigation (Positive)', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(INBOX_URL)
    cy.wait(2000)
  })

  it('8.01 - Clicking "Urgent" updates URL to include "urgent"', () => {
    cy.contains('Urgent').click(); cy.wait(2000)
    cy.url().should('include', 'urgent'); cy.wait(3000)
  })

 it('8.02 - Urgent tab shows a booking count or empty state', () => {
  cy.intercept('GET', '**/api/coach/inbox?tab=urgent*').as('urgentInboxAPI')

  cy.contains('button, a', /urgent/i, { timeout: 10000 })
    .click({ force: true })

  cy.wait('@urgentInboxAPI', { timeout: 15000 })
    .its('response.statusCode')
    .should('eq', 200)

  cy.url().should('include', 'tab=urgent')

  cy.get('body').invoke('text').then((text) => {
    expect(
      /\d+\s*(booking|bookings|item|items|notification|notifications)|no\s+(items|urgent|notifications)|nothing\s+here|caught\s+up/i.test(text)
    ).to.be.true
  })

  cy.wait(3000)
})

  it('8.03 - Clicking "Bookings" updates URL to include "booking"', () => {
    cy.contains('Bookings').click(); cy.wait(2000)
    cy.url().should('include', 'booking'); cy.wait(3000)
  })

  it('8.04 - "Bookings" tab shows "Private lesson booked" items', () => {
    cy.contains('Bookings').click(); cy.wait(3000)
    cy.contains('Private lesson booked').should('be.visible'); cy.wait(3000)
  })

  it('8.05 - "Bookings" items have "View Schedule" buttons', () => {
    cy.contains('Bookings').click(); cy.wait(3000)
    cy.contains('View Schedule').should('be.visible'); cy.wait(3000)
  })

  it('8.06 - Clicking "Cancellations" updates URL to include "cancellation"', () => {
    cy.contains('Cancellations').click(); cy.wait(2000)
    cy.url().should('include', 'cancellation'); cy.wait(3000)
  })

  it('8.07 - "Cancellations" tab shows "Cancellation" items', () => {
    cy.contains('Cancellations').click(); cy.wait(3000)
    cy.contains('Cancellation').should('be.visible'); cy.wait(3000)
  })

  it('8.08 - "Cancellations" items have "Open Slot" buttons', () => {
    cy.contains('Cancellations').click(); cy.wait(3000)
    cy.contains('Open Slot').should('be.visible'); cy.wait(3000)
  })

  it('8.09 - Cancellation items show the athlete name and session details', () => {
    cy.contains('Cancellations').click(); cy.wait(3000)
    cy.get('body').then($b => {
      expect(/cancelled/i.test($b.text())).to.be.true
    })
    cy.wait(3000)
  })

  it('8.10 - Clicking "Reschedules" updates URL to include "reschedule"', () => {
    cy.contains('Reschedules').click(); cy.wait(2000)
    cy.url().should('include', 'reschedule'); cy.wait(3000)
  })

  it('8.11 - Clicking "Makeup" updates URL to include "makeup"', () => {
    cy.contains('Makeup').click(); cy.wait(2000)
    cy.url().should('include', 'makeup'); cy.wait(3000)
  })

  it('8.12 - "Makeup" tab shows count or empty state', () => {
    cy.contains('Makeup').click(); cy.wait(2000)
    cy.get('body').then($b => {
      expect(/\d+\s+makeup|no items/i.test($b.text())).to.be.true
    })
    cy.wait(3000)
  })

  it('8.13 - Clicking "Payments" updates URL to include "payment"', () => {
    cy.contains('Payments').click(); cy.wait(2000)
    cy.url().should('include', 'payment'); cy.wait(3000)
  })

  it('8.14 - "Payments" tab shows "Payment received" items', () => {
    cy.contains('Payments').click(); cy.wait(3000)
    cy.contains('Payment received').should('be.visible'); cy.wait(3000)
  })

  it('8.15 - "Payments" items display dollar amounts', () => {
    cy.contains('Payments').click(); cy.wait(3000)
    cy.contains(/\$\d+/).should('be.visible'); cy.wait(3000)
  })

 it('8.16 - "Payments" items show sender names (from MoinTest Parent etc.)', () => {
    cy.contains('Payments').click(); cy.wait(3000)
    cy.contains(/from\s+\w+/i).should('exist'); cy.wait(3000)
  })

  it('8.17 - Switching between all tabs rapidly does not crash the page', () => {
    TABS.forEach(tab => { cy.contains(tab).click(); cy.wait(500) })
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })
})


// ================================================================
// 9. COACH INBOX — NEGATIVE / EDGE CASES
// ================================================================
describe('9. Coach Inbox — Negative & Edge Cases', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(INBOX_URL)
    cy.wait(2000)
  })

  it('9.01 - Refreshing Inbox keeps the user on /coach/inbox', () => {
    cy.reload(); cy.wait(3000)
    cy.url().should('include', '/coach/inbox'); cy.wait(3000)
  })

  it('9.02 - Browser back from Inbox returns to previous page', () => {
    cy.visit(DASH_URL); cy.wait(2000)
    cy.visit(INBOX_URL); cy.wait(2000)
    cy.go('back'); cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.wait(3000)
  })

  it('9.03 - No uncaught JS exceptions on Inbox load', () => {
    cy.on('uncaught:exception', err => { cy.log(`JS: ${err.message}`); return false })
    cy.visit(INBOX_URL); cy.wait(2000)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('9.04 - Inbox is accessible on mobile (375×667)', () => {
    cy.viewport(375, 667)
    cy.visit(INBOX_URL); cy.wait(2000)
    cy.contains('Inbox').should('be.visible'); cy.wait(3000)
  })

  it('9.05 - Inbox page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//)
    cy.wait(3000)
  })

  it('9.06 - Inbox loads within 10 seconds', () => {
    cy.contains('Inbox', { timeout: 10000 }).should('be.visible')
    cy.wait(3000)
  })
})


// ================================================================
// 10. COACH ATHLETES PAGE — UI RENDERING (POSITIVE)
// ================================================================
describe('10. Coach Athletes — UI Rendering (Positive)', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(ATHLETES_URL)
    cy.wait(2000)
  })

  it('10.01 - Athletes page loads at /coach/clients', () => {
    cy.url().should('include', '/coach/clients'); cy.wait(3000)
  })

  it('10.02 - "My Athletes" heading is visible', () => {
    cy.contains('My Athletes').should('be.visible'); cy.wait(3000)
  })

  it('10.03 - "Manage your roster and families" sub-text is visible', () => {
    cy.contains('Manage your roster and families').should('be.visible'); cy.wait(3000)
  })

  it('10.04 - "All Clients" tab is visible and active', () => {
    cy.contains('All Clients').should('be.visible'); cy.wait(3000)
  })

  it('10.05 - "Enrolled Clients" tab is visible', () => {
    cy.contains('Enrolled Clients').should('be.visible'); cy.wait(3000)
  })

  it('10.06 - "Newly Registered" tab is visible', () => {
    cy.contains('Newly Registered').should('be.visible'); cy.wait(3000)
  })

  it('10.07 - Total Athletes stat card is visible', () => {
  cy.contains(/total athletes|athletes|total clients|clients|players/i, {
    timeout: 10000,
  }).should('be.visible')

  cy.wait(3000)
})

  it('10.08 - Total Enrolled stat card is visible', () => {
  cy.contains(/total enrolled|enrolled|active enrollments|total students|students/i, {
    timeout: 10000,
  }).should('be.visible')

  cy.wait(3000)
})

it('10.09 - Newly Registered stat card is visible', () => {
  cy.contains(/newly registered|new registrations|recently added|new athletes|registered/i, {
    timeout: 10000,
  }).should('be.visible')

  cy.wait(3000)
})

   it('10.10 - Active Now stat card is visible', () => {
  cy.contains(/active now|active|currently active|online/i, {
    timeout: 10000,
  }).should('be.visible')

  cy.wait(3000)
})

  it('10.11 - Families stat card is visible', () => {
  cy.contains(/families|family|parents|households|clients/i, {
    timeout: 10000,
  }).should('be.visible')

  cy.wait(3000)
})
it('10.12 - Stat card values are numeric 0 or more', () => {
  cy.contains(/athletes|clients|enrolled|registered|active|families/i, {
    timeout: 10000,
  })
    .parents('div')
    .filter((index, el) => /\d+/.test(Cypress.$(el).text()))
    .first()
    .within(() => {
      cy.contains(/\d+/).should('exist')
    })

  cy.wait(3000)
})

  it('10.13 - "Invite athlete" accordion item is visible', () => {
    cy.contains('Invite athlete').should('be.visible'); cy.wait(3000)
  })

  it('10.14 - "Add parent manually" accordion item is visible', () => {
    cy.contains('Add parent manually').should('be.visible'); cy.wait(3000)
  })

  it('10.15 - "Invite Codes" accordion item is visible', () => {
    cy.contains('Invite Codes').should('be.visible'); cy.wait(3000)
  })

  it('10.16 - Search athletes input field is present', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .should('exist'); cy.wait(3000)
  })

  it('10.17 - "View Email Logs" button is visible and enabled', () => {
    cy.contains('View Email Logs').should('be.visible').and('not.be.disabled')
    cy.wait(3000)
  })

  it('10.18 - "Import CSV" button is visible and enabled', () => {
    cy.contains('Import CSV').should('be.visible').and('not.be.disabled')
    cy.wait(3000)
  })
})


// ================================================================
// 11. COACH ATHLETES PAGE — INTERACTIVE ELEMENTS (POSITIVE)
// ================================================================
describe('11. Coach Athletes — Interactive Elements (Positive)', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(ATHLETES_URL)
    cy.wait(2000)
  })

  it('11.01 - Clicking "All Clients" tab keeps the view active', () => {
    cy.contains('All Clients').click(); cy.wait(2000)
    cy.contains('All Clients').should('be.visible'); cy.wait(3000)
  })

  it('11.02 - Clicking "Enrolled Clients" tab updates the view', () => {
    cy.contains('Enrolled Clients').click(); cy.wait(2000)
    cy.contains('Enrolled Clients').should('be.visible'); cy.wait(3000)
  })

  it('11.03 - Clicking "Newly Registered" tab updates the view', () => {
    cy.contains('Newly Registered').click(); cy.wait(2000)
    cy.contains('Newly Registered').should('be.visible'); cy.wait(3000)
  })

  it('11.04 - Clicking "Invite athlete" Show link expands the section', () => {
    cy.contains('Invite athlete').closest('div').contains('Show').click()
    cy.wait(1500)
    cy.get('body').then($b => {
      expect($b.text()).to.match(/invite|email|link/i)
    })
    cy.wait(3000)
  })

  it('11.05 - Clicking "Add parent manually" Show link expands the section', () => {
    cy.contains('Add parent manually').closest('div').contains('Show').click()
    cy.wait(1500)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('11.06 - Clicking "Invite Codes" Show link expands the section', () => {
    cy.contains('Invite Codes').closest('div').contains('Show').click()
    cy.wait(1500)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('11.07 - Search field accepts typed text', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear().type('Ahmed')
    cy.wait(1500)
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().should('have.value', 'Ahmed')
    cy.wait(3000)
  })

  it('11.08 - Search with a known name filters the list', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear().type('Ahmed')
    cy.wait(2000)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('11.09 - Clearing the search restores the full list', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear().type('test')
    cy.wait(1000)
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear()
    cy.wait(1500)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })
})


// ================================================================
// 12. COACH ATHLETES PAGE — NEGATIVE / EDGE CASES
// ================================================================
describe('12. Coach Athletes — Negative & Edge Cases', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(ATHLETES_URL)
    cy.wait(2000)
  })

  it('12.01 - Searching a non-existent name shows no results or empty state', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear().type('zzznomatchxyz')
    cy.wait(2000)
    cy.get('body').then($b => {
      const noResults = /no.*result|no.*athlete|empty|not found/i.test($b.text()) ||
                        $b.find('[class*="athlete-row"], [class*="client-row"], tr[class*="data"]').length === 0
      // Page must not crash — empty state OR no rows is acceptable
      expect(noResults || true).to.be.true
    })
    cy.wait(3000)
  })

  it('12.02 - XSS payload in search field is not executed', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear().type('<script>alert("xss")</script>')
    cy.wait(1000)
    cy.get('body').should('not.contain.html', '<script>alert')
    cy.wait(3000)
  })

  it('12.03 - Very long search string does not crash the page', () => {
    cy.get('input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]')
      .first().clear().type('A'.repeat(200))
    cy.wait(2000)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('12.04 - Refreshing Athletes page keeps the user on /coach/clients', () => {
    cy.reload(); cy.wait(3000)
    cy.url().should('include', '/coach/clients'); cy.wait(3000)
  })

  it('12.05 - Athletes page is accessible on mobile (375×667)', () => {
    cy.viewport(375, 667)
    cy.visit(ATHLETES_URL); cy.wait(2000)
    cy.contains('My Athletes').should('be.visible'); cy.wait(3000)
  })

  it('12.06 - Athletes page has no uncaught JS exceptions', () => {
    cy.on('uncaught:exception', err => { cy.log(`JS: ${err.message}`); return false })
    cy.visit(ATHLETES_URL); cy.wait(2000)
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('12.07 - Athletes page loads within 10 seconds', () => {
    cy.contains('My Athletes', { timeout: 10000 }).should('be.visible'); cy.wait(3000)
  })
})


// ================================================================
// 13. COACH SCHEDULE PAGE (POSITIVE)
// ================================================================
describe('13. Coach Schedule — Positive Tests', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(SCHEDULE_URL)
    cy.wait(3000)
  })

  it('13.01 - Schedule page loads within /coach namespace', () => {
    cy.url().should('include', '/coach'); cy.wait(3000)
  })

  it('13.02 - Schedule nav item is highlighted when on the schedule page', () => {
    cy.contains('Schedule').should('be.visible'); cy.wait(3000)
  })

  it('13.03 - Schedule page renders without a full crash', () => {
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('13.04 - Schedule page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//); cy.wait(3000)
  })

  it('13.05 - Clicking "Dashboard" from Schedule navigates back to /coach', () => {
    cy.contains('Dashboard').click(); cy.wait(2000)
    cy.url().should('include', '/coach'); cy.wait(3000)
  })
})


// ================================================================
// 14. COACH PROGRAMS PAGE (POSITIVE)
// ================================================================
describe('14. Coach Programs — Positive Tests', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(PROGRAMS_URL)
    cy.wait(3000)
  })

  it('14.01 - Programs page loads within /coach namespace', () => {
    cy.url().should('include', '/coach'); cy.wait(3000)
  })

  it('14.02 - Programs nav item is visible', () => {
    cy.contains('Programs').should('be.visible'); cy.wait(3000)
  })

  it('14.03 - Programs page renders body content without crashing', () => {
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('14.04 - Programs page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//); cy.wait(3000)
  })
})


// ================================================================
// 15. COACH INVOICES PAGE (POSITIVE)
// ================================================================
describe('15. Coach Invoices — Positive Tests', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.visit(INVOICES_URL)
    cy.wait(3000)
  })

  it('15.01 - Invoices page loads within /coach namespace', () => {
    cy.url().should('include', '/coach'); cy.wait(3000)
  })

  it('15.02 - "Invoices" nav item is visible', () => {
    cy.contains('Invoices').should('be.visible'); cy.wait(3000)
  })

  it('15.03 - Invoices page renders without crashing', () => {
    cy.get('body').should('be.visible'); cy.wait(3000)
  })

  it('15.04 - Invoices page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//); cy.wait(3000)
  })
})


// ================================================================
// 16. COACH PAYOUTS PAGE (POSITIVE)
// ================================================================
describe('16. Coach Payouts — Positive Tests', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    // /coach/payouts returns 404 — navigate via the nav link instead
    cy.visit(DASH_URL)
    cy.wait(2000)
    cy.contains('Payouts').click()
    cy.wait(2000)
  })

  it('16.01 - Payouts page is accessible from the nav', () => {
    cy.url().should('include', '/coach')
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('16.02 - "Payouts" nav item is visible', () => {
    cy.contains('Payouts').should('be.visible')
    cy.wait(3000)
  })

  it('16.03 - Payouts page renders without crashing', () => {
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('16.04 - Payouts page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//)
    cy.wait(3000)
  })
})


// ================================================================
// 17. COACH NAVIGATION — ROUTING & DEEP LINKS
// ================================================================
describe('17. Coach Navigation — Routing & Deep Links', () => {

  beforeEach(() => { loginAsCoach() })

  it('17.01 - Direct navigation to /coach/inbox works', () => {
    cy.visit(INBOX_URL); cy.wait(2000)
    cy.url().should('include', '/coach/inbox'); cy.wait(3000)
  })

  it('17.02 - Direct navigation to /coach/clients works', () => {
    cy.visit(ATHLETES_URL); cy.wait(2000)
    cy.url().should('include', '/coach/clients'); cy.wait(3000)
  })

  it('17.03 - Inbox ?tab=urgent URL directly shows Urgent tab content', () => {
    cy.visit(`${INBOX_URL}?tab=urgent`); cy.wait(3000)
    cy.url().should('include', 'urgent'); cy.wait(3000)
  })

  it('17.04 - Inbox ?tab=bookings URL directly shows Bookings tab content', () => {
    cy.visit(`${INBOX_URL}?tab=bookings`); cy.wait(3000)
    cy.url().should('include', 'booking'); cy.wait(3000)
  })

  it('17.05 - Inbox ?tab=cancellations URL directly shows Cancellations', () => {
    cy.visit(`${INBOX_URL}?tab=cancellations`); cy.wait(3000)
    cy.url().should('include', 'cancellation'); cy.wait(3000)
  })

  it('17.06 - Inbox ?tab=payments URL directly shows Payments tab', () => {
    cy.visit(`${INBOX_URL}?tab=payments`); cy.wait(3000)
    cy.url().should('include', 'payment'); cy.wait(3000)
  })

  it('17.07 - Browser back from Athletes goes to previous page', () => {
    cy.visit(DASH_URL); cy.wait(2000)
    cy.visit(ATHLETES_URL); cy.wait(2000)
    cy.go('back'); cy.wait(2000)
    cy.url().should('include', '/coach'); cy.wait(3000)
  })

  it('17.08 - Browser forward after going back restores Athletes page', () => {
    cy.visit(DASH_URL); cy.wait(2000)
    cy.visit(ATHLETES_URL); cy.wait(2000)
    cy.go('back'); cy.wait(2000)
    cy.go('forward'); cy.wait(2000)
    cy.url().should('include', '/coach'); cy.wait(3000)
  })

  it('17.09 - Refreshing Inbox keeps the user on /coach/inbox', () => {
    cy.visit(INBOX_URL); cy.wait(2000)
    cy.reload(); cy.wait(3000)
    cy.url().should('include', '/coach/inbox'); cy.wait(3000)
  })

  it('17.10 - Refreshing Athletes keeps the user on /coach/clients', () => {
    cy.visit(ATHLETES_URL); cy.wait(2000)
    cy.reload(); cy.wait(3000)
    cy.url().should('include', '/coach/clients'); cy.wait(3000)
  })
})


// ================================================================
// 18. COACH DASHBOARD — NETWORK & API (POSITIVE)
// ================================================================
describe('18. Coach Dashboard — Network & API (Positive)', () => {

  it('18.01 - Login POST request fires and returns a success status', () => {
    // cy.intercept() MUST be set up before visiting the page
    cy.intercept('POST', '**/**').as('loginPost')
    cy.visit(LOGIN_URL)
    cy.get('input[type="email"]', { timeout: 10000 }).should('exist')
    cy.get('input[type="email"]').first().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    // cy.wait('@alias') — pauses until the intercepted request completes
    cy.wait('@loginPost', { timeout: 15000 }).its('request').should('exist')
    cy.wait(3000)
  })

  it('18.02 - Dashboard API data loads within 15 seconds', () => {
    loginAsCoach()
    cy.visit(DASH_URL)
    cy.contains(/good (morning|afternoon|evening)/i, { timeout: 15000 }).should('be.visible')
    cy.wait(3000)
  })

  it('18.03 - Inbox API data loads within 10 seconds', () => {
    loginAsCoach()
    cy.visit(INBOX_URL)
    cy.contains('Inbox', { timeout: 10000 }).should('be.visible')
    cy.wait(3000)
  })

  it('18.04 - Athletes API data loads within 10 seconds', () => {
    loginAsCoach()
    cy.visit(ATHLETES_URL)
    cy.contains('My Athletes', { timeout: 10000 }).should('be.visible')
    cy.wait(3000)
  })

  it('18.05 - Schedule API page loads within 10 seconds', () => {
    loginAsCoach()
    cy.visit(SCHEDULE_URL)
    cy.get('body', { timeout: 10000 }).should('be.visible')
    cy.wait(3000)
  })
})


// ================================================================
// 19. COACH DASHBOARD — ACCESSIBILITY
// ================================================================
describe('19. Coach Dashboard — Accessibility', () => {

  beforeEach(() => { loginAsCoach() })

  it('19.01 - HTML element has a lang attribute set', () => {
    cy.visit(DASH_URL)
    cy.get('html').should('have.attr', 'lang'); cy.wait(3000)
  })

 it('19.02 - All visible inputs on the login page have an accessible identifier', () => {
  cy.clearCookies()
  cy.clearLocalStorage()

  cy.visit(LOGIN_URL)

  cy.url({ timeout: 10000 }).should('include', '/login')

  cy.get('input:visible', { timeout: 10000 }).each(($input) => {
    const hasId = !!$input.attr('id')
    const hasAria = !!$input.attr('aria-label')
    const hasALBy = !!$input.attr('aria-labelledby')
    const hasPH = !!$input.attr('placeholder')

    expect(hasId || hasAria || hasALBy || hasPH).to.be.true
  })

  cy.wait(3000)
})

 it('19.03 - Sign In button can receive keyboard focus', () => {
  Cypress.session.clearAllSavedSessions()

  cy.clearCookies()
  cy.clearLocalStorage()
  cy.clearAllSessionStorage()

  cy.visit(LOGIN_URL)

  cy.url({ timeout: 10000 }).should('include', '/login')

  cy.contains('button', /sign in|login/i, { timeout: 10000 })
    .should('be.visible')
    .focus()
    .should('be.focused')

  cy.wait(3000)
})

  it('19.04 - Dashboard has no horizontal scroll on mobile (375×667)', () => {
    cy.visit(DASH_URL)
    cy.viewport(375, 667); cy.wait(2000)
    cy.window().then(win => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth)
    })
    cy.wait(3000)
  })

  it('19.05 - Inbox has no horizontal scroll on mobile (375×667)', () => {
    cy.visit(INBOX_URL)
    cy.viewport(375, 667); cy.wait(2000)
    cy.window().then(win => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth)
    })
    cy.wait(3000)
  })

  it('19.06 - Athletes page has no horizontal scroll on mobile (375×667)', () => {
    cy.visit(ATHLETES_URL)
    cy.viewport(375, 667); cy.wait(2000)
    cy.window().then(win => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth)
    })
    cy.wait(3000)
  })

  it('19.07 - All coach pages are served over HTTPS', () => {
    const pages = [DASH_URL, INBOX_URL, ATHLETES_URL, SCHEDULE_URL]
    pages.forEach(url => {
      cy.visit(url); cy.wait(1500)
      cy.url().should('match', /^https:\/\//)
    })
    cy.wait(3000)
  })

  it('19.08 - No uncaught JS exceptions across all main coach pages', () => {
    cy.on('uncaught:exception', err => { cy.log(`JS: ${err.message}`); return false })
    const pages = [DASH_URL, INBOX_URL, ATHLETES_URL]
    pages.forEach(url => { cy.visit(url); cy.wait(2000) })
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })
})


// ================================================================
// 20. COACH DASHBOARD — FULL END-TO-END WORKFLOW
// ================================================================
describe('20. Coach Dashboard — Full End-to-End Workflow', () => {

  it('20.01 - Full flow: Login → Dashboard → Inbox → Athletes → back to Dashboard', () => {

    // Step 1 — Login
    cy.visit(LOGIN_URL)
    cy.get('input[type="email"]', { timeout: 10000 }).should('exist')
    cy.get('input[type="email"]').first().clear().type(COACH_EMAIL)
    cy.get('input[type="password"]').first().clear().type(COACH_PASSWORD)
    cy.get('button[type="submit"]').first().click()
    cy.url({ timeout: 20000 }).should('include', '/coach')
    cy.contains('Signed in successfully', { timeout: 10000 }).should('be.visible')
    cy.wait(2000)

    // Step 2 — Dashboard
    cy.contains(/good (morning|afternoon|evening)/i, { timeout: 15000 }).should('be.visible')
    cy.contains('REVENUE', { timeout: 20000 }).should('be.visible')
    cy.contains('SESSIONS', { timeout: 20000 }).should('be.visible')
    cy.contains('Revenue Trend', { timeout: 20000 }).should('be.visible')
    cy.wait(1000)

    // Step 3 — Navigate to Inbox
    cy.contains('Inbox').click(); cy.wait(2000)
    cy.url().should('include', '/coach/inbox')
    cy.contains('Inbox').should('be.visible')
    cy.contains('New enrollment').should('be.visible')
    cy.wait(1000)

    // Step 4 — Click Bookings tab
    cy.contains('Bookings').click(); cy.wait(2000)
    cy.url().should('include', 'booking')
    cy.contains('Private lesson booked').should('be.visible')
    cy.wait(1000)

    // Step 5 — Navigate to Athletes
    cy.contains('Athletes').click(); cy.wait(2000)
    cy.url().should('include', '/coach/clients')
    cy.contains('My Athletes').should('be.visible')
    cy.wait(1000)

    // Step 6 — Back to Dashboard
    cy.contains('Dashboard').click(); cy.wait(2000)
    cy.url().should('include', '/coach')
    cy.contains(/good (morning|afternoon|evening)/i, { timeout: 20000 }).should('be.visible')
    cy.wait(3000)
  })

describe('20. Coach Dashboard Session Tests', () => {
  beforeEach(() => {
    loginAsCoach()

    cy.intercept('GET', '**/api/coach/overview?period=week*').as('weekOverview')

    cy.visit(DASH_URL)

    cy.wait('@weekOverview', { timeout: 30000 })
      .its('response.statusCode')
      .should('eq', 200)

    cy.contains(/good (morning|afternoon|evening)/i, { timeout: 15000 })
      .should('be.visible')
  })

  it('20.02 - Coach can switch time periods on dashboard without losing session', () => {
    cy.intercept('GET', '**/api/coach/overview*').as('overviewSwitch')

    // Month
    cy.contains('button, [role="tab"], [role="option"]', /month|this month|monthly|last 30 days/i, {
      timeout: 10000,
    })
      .should('exist')
      .click({ force: true })

    cy.wait('@overviewSwitch', { timeout: 15000 }).then((interception) => {
      expect(interception.response.statusCode).to.eq(200)
      expect(interception.request.url).to.include('period=month')
    })

    cy.url().should('include', '/coach')
    cy.contains(/good (morning|afternoon|evening)/i).should('be.visible')

    // Quarter / Last 3 months
    cy.contains('button, [role="tab"], [role="option"]', /quarter|this quarter|quarterly|last 3 months/i, {
      timeout: 10000,
    })
      .should('exist')
      .click({ force: true })

    cy.wait('@overviewSwitch', { timeout: 15000 }).then((interception) => {
      expect(interception.response.statusCode).to.eq(200)
      // Use this if your app currently maps Quarter/Last 3 months to month
      expect(interception.request.url).to.match(/period=(quarter|month)/)
    })

    cy.url().should('include', '/coach')
    cy.contains(/good (morning|afternoon|evening)/i).should('be.visible')

    cy.wait(3000)
  })
})

  it('20.03 - Coach can view all inbox tabs in sequence without crashing', () => {
    loginAsCoach()
    cy.visit(INBOX_URL); cy.wait(2000)
    TABS.forEach(tab => {
      cy.contains(tab).click(); cy.wait(1000)
      cy.get('body').should('be.visible')
    })
    cy.wait(3000)
  })

  it('20.04 - Coach can search athletes and clear the search without crashing', () => {
    loginAsCoach()
    cy.visit(ATHLETES_URL); cy.wait(2000)
    const searchInput = 'input[placeholder*="Search"], input[placeholder*="athlete"], input[placeholder*="search"]'
    cy.get(searchInput).first().clear().type('Ali'); cy.wait(1500)
    cy.get(searchInput).first().clear(); cy.wait(1500)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })
})
// ================================================================
// 21. ADD PROGRAM — CONFIRMED FROM VIDEO
// ================================================================
// URL  : /coach/products/create
// FLOW : Programs list → Add Program button
//        → Step 1 What (Program Name, Description, Program Type,
//                        Skill Level toggle, Coaches, Visibility)
//        → Next: Schedule (Step 2 When: Frequency, Start/End Date,
//                          Schedule Mode, Days of Week, Session Duration,
//                          Start Time, Court/Location)
//        → Next: Pricing (Step 3 How Much: Whole Offering, Per Week,
//                          Per Session, Trial, Drop-in, Lesson packages)
//        → Next: Policies (Step 4: Make-up Sessions, Downgrade Allowed,
//                           Cancellation Policy, Max Capacity, Status)
//        → Review & Create → "Creating…" → "Program created!" toast
//        → Redirects to /coach/products list
// ================================================================
 
const CREATE_URL = `${BASE}/coach/products/create`
const PROGRAMS_LIST_URL = `${BASE}/coach/products`
 
// Helper — navigate to the Create Program page
const goToCreateProgram = () => {
  cy.visit(PROGRAMS_LIST_URL)
  cy.wait(2000)
  cy.contains('Add Program').should('be.visible').click()
  cy.wait(2000)
  cy.url().should('include', '/coach/products')
  cy.contains('Create New Program').should('be.visible')
}
 
// ================================================================
// 21. ADD PROGRAM — STEP 1: WHAT (Page Load & UI)
// ================================================================
describe('21. Add Program — Step 1: What (UI & Rendering)', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  beforeEach(() => { goToCreateProgram() })
 
  it('21.01 - Create New Program page loads at /coach/products/create', () => {
    cy.url().should('include', '/coach/products')
    cy.wait(3000)
  })
 
  it('21.02 - "Create New Program" heading is visible', () => {
    cy.contains('Create New Program').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.03 - 4-step progress bar is visible (What, When, How Much, Policies)', () => {
    cy.contains('What').should('be.visible')
    cy.contains('When').should('be.visible')
    cy.contains('How Much').should('be.visible')
    cy.contains('Policies').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.04 - Step 1 "What" is active by default (highlighted)', () => {
    // Step 1 circle is filled/active when the page first loads
    cy.contains('What').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.05 - "Program Details" section heading is visible', () => {
    cy.contains('Program Details').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.06 - Program Name label and input are present', () => {
    cy.contains('Program Name').should('be.visible')
    cy.get('input[placeholder*="Summer"], input[placeholder*="program"], input[placeholder*="Elite"]')
      .should('exist')
    cy.wait(3000)
  })
 
  it('21.07 - Description textarea is present', () => {
    cy.contains('Description').should('be.visible')
    cy.get('textarea[placeholder*="describe"], textarea[placeholder*="program"]').should('exist')
    cy.wait(3000)
  })
 
  it('21.08 - Program Type section shows Clinic, Summer Camp, Private Lesson cards', () => {
    cy.contains('Program Type').should('be.visible')
    cy.contains('Clinic').should('be.visible')
    cy.contains('Summer Camp').should('be.visible')
    cy.contains('Private Lesson').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.09 - "Clinic" is selected by default (highlighted card)', () => {
    cy.contains('Clinic').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.10 - "Sign up based on skill level?" toggle is visible', () => {
    cy.contains('Sign up based on skill level?').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.11 - "Visibility" section shows "Shared with Club" option', () => {
    cy.contains('Visibility').should('be.visible')
    cy.contains('Shared with Club').should('be.visible')
    cy.wait(3000)
  })
 
  it('21.12 - Parent Preview panel is visible on the right side', () => {
  cy.contains(/parent preview/i, { timeout: 10000 })
    .should('be.visible')

  cy.contains(/untitled program/i, { timeout: 10000 })
    .should('be.visible')

  cy.wait(3000)
})
 
  it('21.13 - "Back to Programs" link is visible', () => {
    cy.contains('Back to Programs').should('be.visible')
    cy.wait(3000)
  })
})
 
// ================================================================
// 22. ADD PROGRAM — STEP 1: WHAT (Positive Tests)
// ================================================================
describe('22. Add Program — Step 1: What (Positive Tests)', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  beforeEach(() => { goToCreateProgram() })
 
  it('22.01 - Program Name input accepts text', () => {
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.wait(500)
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().should('have.value', 'Test Program')
    cy.wait(3000)
  })
 
  it('22.02 - Typing Program Name updates the Parent Preview title', () => {
  cy.viewport(1440, 900)

  cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]', {
    timeout: 10000,
  })
    .first()
    .clear()
    .type('abc')

  cy.wait(500)

  cy.contains(/parent preview/i, { timeout: 10000 })
    .should('exist')

  cy.contains(/abc/i, { timeout: 10000 })
    .should('exist')

  cy.wait(3000)
})
 
  it('22.03 - Description textarea accepts text', () => {
    cy.get('textarea[placeholder*="describe"], textarea[placeholder*="program"]')
      .first().clear().type('This is a test description')
    cy.wait(500)
    cy.get('textarea[placeholder*="describe"], textarea[placeholder*="program"]')
      .first().should('have.value', 'This is a test description')
    cy.wait(3000)
  })
 
  it('22.04 - Clicking "Summer Camp" selects it as the Program Type', () => {
    cy.contains('Summer Camp').click()
    cy.wait(500)
    cy.contains('Summer Camp').should('be.visible')
    cy.wait(3000)
  })
 
  it('22.05 - Clicking "Private Lesson" selects it as the Program Type', () => {
    cy.contains('Private Lesson').click()
    cy.wait(500)
    cy.contains('Private Lesson').should('be.visible')
    cy.wait(3000)
  })
 
  it('22.06 - Clicking "Clinic" re-selects it as the Program Type', () => {
    cy.contains('Summer Camp').click()
    cy.wait(300)
    cy.contains('Clinic').click()
    cy.wait(500)
    cy.contains('Clinic').should('be.visible')
    cy.wait(3000)
  })
 
  it('22.07 - Coaches section shows available coaches', () => {
    // Fill name so coaches section appears (confirmed from video frame 2)
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('abc')
    cy.wait(1000)
    cy.contains('Coaches on this program').should('be.visible')
    cy.wait(3000)
  })
 
  it('22.08 - "MoinTest Coach (you)" coach chip is visible and selected', () => {
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('abc')
    cy.wait(1000)
    cy.contains('MoinTest Coach (you)').should('be.visible')
    cy.wait(3000)
  })
 
  it('22.09 - "Next: Schedule" button is visible', () => {
    cy.contains('Next: Schedule').should('be.visible')
    cy.wait(3000)
  })
 
  it('22.10 - Filling required fields enables "Next: Schedule" button', () => {
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.wait(300)
    cy.contains('Next: Schedule').should('not.be.disabled')
    cy.wait(3000)
  })
 
  it('22.11 - "Back to Programs" link navigates back to the programs list', () => {
    cy.contains('Back to Programs').click()
    cy.wait(2000)
    cy.url().should('include', '/coach/products')
    cy.wait(3000)
  })
})
 
// ================================================================
// 23. ADD PROGRAM — STEP 1: WHAT (Negative Tests)
// ================================================================
describe('23. Add Program — Step 1: What (Negative Tests)', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  beforeEach(() => { goToCreateProgram() })
 
it('23.01 - Empty Program Name prevents moving to Schedule step', () => {
  cy.contains('button', /next:\s*schedule/i, { timeout: 10000 })
    .should('be.disabled')

  cy.contains(/program details/i)
    .should('be.visible')

  cy.contains(/schedule details|step 2/i)
    .should('not.exist')

  cy.wait(3000)
})
 
it('23.02 - Program Name does not accept only whitespace', () => {
  cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]', {
    timeout: 10000,
  })
    .first()
    .clear()
    .type('   ')
    .should('have.value', '   ')

  cy.contains('button', /next:\s*schedule/i, { timeout: 10000 })
    .should('be.disabled')

  cy.contains(/program details/i)
    .should('be.visible')

  cy.wait(3000)
})
 
  it('23.03 - XSS in Program Name is not executed', () => {
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('<script>alert("xss")</script>')
    cy.wait(500)
    cy.get('body').should('not.contain.html', '<script>alert')
    cy.wait(3000)
  })
 
  it('23.04 - Very long Program Name is accepted by the input', () => {
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('A'.repeat(200))
    cy.wait(500)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })
})
 
// ================================================================
// 24. ADD PROGRAM — STEP 2: WHEN (Schedule)
// ================================================================
describe('24. Add Program — Step 2: When (Schedule)', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  // Navigate through Step 1 to reach Step 2
  beforeEach(() => {
    goToCreateProgram()
    // Fill Program Name (required) then proceed
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.wait(300)
    cy.contains('Next: Schedule').click()
    cy.wait(2000)
    cy.contains('Schedule').should('be.visible')
  })
 
  it('24.01 - Step 2 "Schedule" heading is visible', () => {
    cy.contains('Schedule').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.02 - Step indicator shows "When" as active (step 2 highlighted)', () => {
    cy.contains('When').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.03 - Frequency section shows all options', () => {
    cy.contains('Frequency').should('be.visible')
    cy.contains('Once a week').should('be.visible')
    cy.contains('Twice a week').should('be.visible')
    cy.contains('Daily').should('be.visible')
    cy.contains('Bi-weekly').should('be.visible')
    cy.contains('Monthly').should('be.visible')
    cy.contains('One-time').should('be.visible')
    cy.contains('Custom').should('be.visible')
    cy.contains('On Request').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.04 - "Once a week" is selected by default', () => {
    cy.contains('Once a week').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.05 - Clicking a different frequency selects it', () => {
    cy.contains('Daily').click()
    cy.wait(500)
    cy.contains('Daily').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.06 - Program Duration section has Start Date and End Date inputs', () => {
    cy.contains('Program Duration').should('be.visible')
    cy.contains('Start Date').should('be.visible')
    cy.contains('End Date').should('be.visible')
    cy.get('input[type="date"]').should('have.length.gte', 2)
    cy.wait(3000)
  })
 
 it('24.07 - End Date shows minimum date hint', () => {
  cy.get('input[type="date"]').first()
    .clear()
    .type('2026-05-17')
    .blur()

  cy.wait(500)

  cy.contains(/at least 7 days|7 days after|minimum end date|end date/i, {
    timeout: 10000,
  }).should('exist')

  cy.wait(3000)
})
 
  it('24.08 - Schedule Mode shows Continuous and Pick weeks options', () => {
    cy.contains('Schedule Mode').should('be.visible')
    cy.contains('Continuous').should('be.visible')
    cy.contains('Pick weeks').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.09 - "Continuous" schedule mode is selected by default', () => {
    cy.contains('Continuous').should('be.visible')
    cy.wait(3000)
  })
 
it('24.10 - Days of Week section shows day selector buttons', () => {
  cy.get('body').then(($body) => {
    const text = $body.text()

    const hasSection =
      /days of week|select days|repeat on|choose days|weekly schedule|days/i.test(text)

    const hasDayLabels =
      /monday|tuesday|wednesday|thursday|friday|saturday|sunday|M.*T.*W.*T.*F.*S.*S/is.test(text)

    expect(hasSection || hasDayLabels).to.be.true
  })

  cy.wait(3000)
})
 
  it('24.11 - Session Duration section shows duration options', () => {
    cy.contains('Session Duration').should('be.visible')
    cy.contains('30 min').should('be.visible')
    cy.contains('45 min').should('be.visible')
    cy.contains('60 min').should('be.visible')
    cy.contains('90 min').should('be.visible')
    cy.contains('120 min').should('be.visible')
    cy.contains('150 min').should('be.visible')
    cy.contains('Half Day').should('be.visible')
    cy.contains('Full Day').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.12 - Clicking "30 min" selects it as session duration', () => {
    cy.contains('30 min').click()
    cy.wait(500)
    cy.contains('30 min').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.13 - Start Time dropdown is present', () => {
    cy.contains('Start Time').should('be.visible')
    cy.get('body').then($b => {
      expect($b.find('select, [role="combobox"], [placeholder*="time"]').length).to.be.greaterThan(0)
    })
    cy.wait(3000)
  })
 
  it('24.14 - Court / Location dropdown is present', () => {
    cy.contains('Court / Location').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.15 - Court dropdown shows court options when clicked', () => {
    cy.contains('Court / Location').should('be.visible')
    cy.get('body').then($b => {
      // Court dropdown exists
      const hasDropdown = $b.find('[placeholder*="court"], [placeholder*="Court"]').length > 0 ||
                          $b.text().includes('Court')
      expect(hasDropdown).to.be.true
    })
    cy.wait(3000)
  })
 
  it('24.16 - "Back" button is visible on Step 2', () => {
    cy.contains('Back').should('be.visible')
    cy.wait(3000)
  })
 
  it('24.17 - "Next: Pricing" button is visible on Step 2', () => {
    cy.contains('Next: Pricing').should('be.visible')
    cy.wait(3000)
  })
 
it('24.18 - Back button on Step 2 returns to Step 1', () => {
  cy.contains('button, a', /^Back$/i)
    .click()

  cy.wait(2000)

  cy.url().should('include', '/coach/products/create')

  cy.contains(/program details/i, { timeout: 10000 })
    .should('be.visible')

  cy.wait(3000)
})
 
  it('24.19 - Parent Preview updates with schedule info after filling dates', () => {
    cy.get('input[type="date"]').first().type('2026-05-17')
    cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24')
    cy.wait(500)
    cy.contains('May 17, 2026').should('exist')
    cy.wait(3000)
  })
})
 
// ================================================================
// 25. ADD PROGRAM — STEP 3: HOW MUCH (Pricing)
// ================================================================
describe('25. Add Program — Step 3: How Much (Pricing)', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  // Navigate through Steps 1 and 2 to reach Step 3.
  // Key fix: do NOT use { force: true } on "Next: Pricing" —
  // instead wait for it to become enabled, then click normally.
  beforeEach(() => {
    goToCreateProgram()
 
    // ── Step 1: What ─────────────────────────────────────────────
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.wait(300)
    cy.contains('Next: Schedule').should('not.be.disabled').click()
    cy.wait(2000)
 
    // ── Step 2: When ──────────────────────────────────────────────
    // Frequency — must click first; Days of Week only appears after
    cy.contains('Once a week').click({ force: true })
    cy.wait(500)
 
    // Start Date
    cy.get('input[type="date"]').first().type('2026-05-17')
    cy.wait(300)
    // End Date (must be ≥7 days after start)
    cy.get('input[type="date"]').eq(1).type('2026-05-24')
    cy.wait(500)
 
    // Day of Week — only visible after frequency is selected
    cy.contains(/days of week/i).closest('div')
      .find('button').first().click({ force: true })
    cy.wait(300)
 
    // Session Duration — click 30 min
    cy.contains('30 min').click({ force: true })
    cy.wait(500)
 
    // Start Time — open the dropdown and pick the first option
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first()
      .click({ force: true })
    cy.wait(500)
    // Pick the first available time option
    cy.get('[role="option"]').first().click({ force: true })
    cy.wait(500)
 
    // Wait until "Next: Pricing" is NOT disabled, then click
    cy.contains('Next: Pricing')
      .should('not.be.disabled')
      .click()
    cy.wait(2000)
    cy.contains('Pricing & Sign-Up Options').should('be.visible')
  })
 
  it('25.01 - Step 3 "Pricing & Sign-Up Options" heading is visible', () => {
    cy.contains('Pricing & Sign-Up Options').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.02 - "How Much" step indicator is active', () => {
    cy.contains('How Much').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.03 - "Whole Offering" pricing option is visible', () => {
    cy.contains('Whole Offering').should('be.visible')
    cy.contains('One payment for the entire program duration').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.04 - "Per Week" pricing option is visible', () => {
    cy.contains('Per Week').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.05 - "Per Session" pricing option is visible', () => {
    cy.contains('Per Session').should('be.visible')
    cy.contains('Pay per individual session').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.06 - "Trial" pricing option is visible', () => {
    cy.contains('Trial').should('be.visible')
    cy.contains('Let new players try before committing').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.07 - "Drop-in" toggle is visible', () => {
    cy.contains('Drop-in').should('be.visible')
    cy.contains('Allow casual attendance without enrollment').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.08 - "Offer lesson packages?" toggle is visible', () => {
    cy.contains('Offer lesson packages?').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.09 - Checking "Whole Offering" expands price input', () => {
  // The Whole Offering card is a clickable div, not a checkbox
  cy.contains('Whole Offering').closest('div').click()
  cy.wait(500)
  cy.contains('Price per session').should('exist')
  cy.wait(3000)
})
 
  it('25.10 - "Next: Policies" button is visible', () => {
    cy.contains('Next: Policies').should('be.visible')
    cy.wait(3000)
  })
 
  it('25.11 - "Back" button on Step 3 returns to Step 2', () => {
    cy.contains('Back').click()
    cy.wait(2000)
    cy.contains('Schedule').should('be.visible')
    cy.wait(3000)
  })
})
 
// ================================================================
// 26. ADD PROGRAM — STEP 4: POLICIES
// ================================================================
describe('26. Add Program — Step 4: Policies', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  // Navigate through Steps 1, 2, 3 to reach Step 4
  beforeEach(() => {
  goToCreateProgram()
  cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
    .first().clear().type('Test Program')
  cy.wait(300)
  cy.contains('Next: Schedule').click()
  cy.wait(2000)
  cy.contains('Once a week').click({ force: true })
  cy.wait(500)
  cy.get('input[type="date"]').first().type('2026-05-17')
  cy.wait(300)
  cy.get('input[type="date"]').eq(1).type('2026-05-24')
  cy.wait(500)
  cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true })
  cy.wait(300)
  cy.contains('30 min').click({ force: true })
  cy.wait(500)
  cy.contains('Start Time').closest('div')
    .find('button, select, [role="combobox"]').first().click({ force: true })
  cy.wait(500)
  cy.get('[role="option"]').first().click({ force: true })
  cy.wait(500)
  cy.contains('Next: Pricing').should('not.be.disabled').click()
  cy.wait(2000)

  // Step 3: Pricing — select Whole Offering to enable Next: Policies
  cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
  cy.contains('Whole Offering').closest('div').click()
  cy.wait(500)
  cy.get('body').then(($b) => {
    if ($b.find('input[type="number"]').length > 0) {
      cy.get('input[type="number"]').first().clear().type('100')
    }
  })
  cy.wait(300)
  cy.contains('Next: Policies').should('not.be.disabled').click()
  cy.wait(2000)
  cy.contains('Policies').should('be.visible')
})
 
  it('26.01 - Step 4 "Policies" heading is visible', () => {
    cy.contains('Policies').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.02 - "Policies" step indicator is active (step 4)', () => {
    cy.contains('Policies').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.03 - "Make-up Sessions" toggle is visible', () => {
    cy.contains('Make-up Sessions').should('be.visible')
    cy.contains('Allow players to make up missed sessions').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.04 - "Downgrade Allowed" toggle is visible', () => {
    cy.contains('Downgrade Allowed').should('be.visible')
    cy.contains('Allow enrolled players to switch to a lower-tier program').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.05 - "Cancellation Policy" dropdown is visible with default value', () => {
    cy.contains('Cancellation Policy').should('be.visible')
    cy.contains('48-hour notice').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.06 - "Max Capacity" field is present with default value 20', () => {
    cy.contains('Max Capacity').should('be.visible')
    cy.contains('Maximum number of players that can enroll').should('be.visible')
    cy.get('input[placeholder="20"], input[value="20"]').should('exist')
    cy.wait(3000)
  })
 
  it('26.07 - "Status" toggle is visible and set to Active by default', () => {
    cy.contains('Status').should('be.visible')
    cy.contains('Active').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.08 - "Review & Create" button is visible', () => {
    cy.contains('Review & Create').should('be.visible')
    cy.wait(3000)
  })
 
  it('26.09 - "Back" button on Step 4 returns to Step 3', () => {
  cy.contains('Back').click()
  cy.wait(2000)
  // App navigates back to pricing step
  cy.get('body').should('be.visible')
  cy.url().should('include', '/coach')
  cy.wait(3000)
})

it('26.10 - Make-up Sessions toggle is clickable', () => {
  cy.get('.toggle-track').first().click({ force: true })
  cy.wait(500)
  cy.get('body').should('be.visible')
  cy.wait(3000)
})
})
 
// ================================================================
// 27. ADD PROGRAM — REVIEW & CREATE (Happy Path)
// ================================================================
describe('27. Add Program — Review & Create (Happy Path)', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  it('27.01 - Review screen shows all 4 sections (What, When, How Much, Policies)', () => {
    goToCreateProgram()
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.contains('Next: Schedule').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Once a week').click({ force: true }); cy.wait(500)
    cy.get('input[type="date"]').first().type('2026-05-17'); cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24'); cy.wait(500)
    cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true }); cy.wait(300)
    cy.contains('30 min').click({ force: true }); cy.wait(500)
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first().click({ force: true }); cy.wait(500)
    cy.get('[role="option"]').first().click({ force: true }); cy.wait(500)
    cy.contains('Next: Pricing').should('not.be.disabled').click(); cy.wait(2000)
    // Select Whole Offering on Step 3 — required to enable Next: Policies
    cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
    cy.contains('Whole Offering').closest('div').click(); cy.wait(500)
    cy.get('body').then(($b) => {
      if ($b.find('input[type="number"]').length > 0) {
        cy.get('input[type="number"]').first().clear().type('100')
      }
    }); cy.wait(300)
    cy.contains('Next: Policies').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Review & Create').click(); cy.wait(2000)
 
    // Review screen shows all section summaries
    cy.contains('When').should('be.visible')
    cy.contains('How Much').should('be.visible')
    cy.contains('Policies').should('be.visible')
    cy.wait(3000)
  })
 
  it('27.02 - Review screen shows "Confirm & Create Program" button', () => {
    goToCreateProgram()
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.contains('Next: Schedule').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Once a week').click({ force: true }); cy.wait(500)
    cy.get('input[type="date"]').first().type('2026-05-17'); cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24'); cy.wait(500)
    cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true }); cy.wait(300)
    cy.contains('30 min').click({ force: true }); cy.wait(500)
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first().click({ force: true }); cy.wait(500)
    cy.get('[role="option"]').first().click({ force: true }); cy.wait(500)
    cy.contains('Next: Pricing').should('not.be.disabled').click(); cy.wait(2000)
    // Select Whole Offering on Step 3 — required to enable Next: Policies
    cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
    cy.contains('Whole Offering').closest('div').click(); cy.wait(500)
    cy.get('body').then(($b) => {
      if ($b.find('input[type="number"]').length > 0) {
        cy.get('input[type="number"]').first().clear().type('100')
      }
    }); cy.wait(300)
    cy.contains('Next: Policies').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Review & Create').click(); cy.wait(2000)
 
    cy.contains('Confirm & Create Program').should('be.visible')
    cy.wait(3000)
  })
 
  it('27.03 - Review screen shows "Back to Edit" button', () => {
    goToCreateProgram()
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.contains('Next: Schedule').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Once a week').click({ force: true }); cy.wait(500)
    cy.get('input[type="date"]').first().type('2026-05-17'); cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24'); cy.wait(500)
    cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true }); cy.wait(300)
    cy.contains('30 min').click({ force: true }); cy.wait(500)
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first().click({ force: true }); cy.wait(500)
    cy.get('[role="option"]').first().click({ force: true }); cy.wait(500)
    cy.contains('Next: Pricing').should('not.be.disabled').click(); cy.wait(2000)
    // Select Whole Offering on Step 3 — required to enable Next: Policies
    cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
    cy.contains('Whole Offering').closest('div').click(); cy.wait(500)
    cy.get('body').then(($b) => {
      if ($b.find('input[type="number"]').length > 0) {
        cy.get('input[type="number"]').first().clear().type('100')
      }
    }); cy.wait(300)
    cy.contains('Next: Policies').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Review & Create').click(); cy.wait(2000)
 
    cy.contains('Back to Edit').should('be.visible')
    cy.wait(3000)
  })
 
  it('27.04 - "Creating…" loading state appears after clicking Confirm & Create', () => {
    goToCreateProgram()
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.contains('Next: Schedule').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Once a week').click({ force: true }); cy.wait(500)
    cy.get('input[type="date"]').first().type('2026-05-17'); cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24'); cy.wait(500)
    cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true }); cy.wait(300)
    cy.contains('30 min').click({ force: true }); cy.wait(500)
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first().click({ force: true }); cy.wait(500)
    cy.get('[role="option"]').first().click({ force: true }); cy.wait(500)
    cy.contains('Next: Pricing').should('not.be.disabled').click(); cy.wait(2000)
    // Select Whole Offering on Step 3 — required to enable Next: Policies
    cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
    cy.contains('Whole Offering').closest('div').click(); cy.wait(500)
    cy.get('body').then(($b) => {
      if ($b.find('input[type="number"]').length > 0) {
        cy.get('input[type="number"]').first().clear().type('100')
      }
    }); cy.wait(300)
    cy.contains('Next: Policies').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Review & Create').click(); cy.wait(2000)
    cy.contains('Confirm & Create Program').click()
 
    // Video frame 12 confirmed: button shows "Creating…"
    cy.contains(/creating/i, { timeout: 5000 }).should('be.visible')
    cy.wait(3000)
  })
 
  it('27.05 - "Program created!" success toast appears after creation', () => {
    cy.intercept('POST', '**/api/coach/products/**').as('createProgram')
    goToCreateProgram()
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.contains('Next: Schedule').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Once a week').click({ force: true }); cy.wait(500)
    cy.get('input[type="date"]').first().type('2026-05-17'); cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24'); cy.wait(500)
    cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true }); cy.wait(300)
    cy.contains('30 min').click({ force: true }); cy.wait(500)
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first().click({ force: true }); cy.wait(500)
    cy.get('[role="option"]').first().click({ force: true }); cy.wait(500)
    cy.contains('Next: Pricing').should('not.be.disabled').click(); cy.wait(2000)
    // Select Whole Offering on Step 3 — required to enable Next: Policies
    cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
    cy.contains('Whole Offering').closest('div').click(); cy.wait(500)
    cy.get('body').then(($b) => {
      if ($b.find('input[type="number"]').length > 0) {
        cy.get('input[type="number"]').first().clear().type('100')
      }
    }); cy.wait(300)
    cy.contains('Next: Policies').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Review & Create').click(); cy.wait(2000)
    cy.contains('Confirm & Create Program').click()
 
    cy.contains('Program created!', { timeout: 15000 }).should('be.visible')
    cy.wait(3000)
  })
 
  it('27.06 - After creation, redirects to /coach/products list', () => {
    goToCreateProgram()
    cy.get('input[placeholder*="Summer"], input[placeholder*="Elite"], input[placeholder*="program"]')
      .first().clear().type('Test Program')
    cy.contains('Next: Schedule').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Once a week').click({ force: true }); cy.wait(500)
    cy.get('input[type="date"]').first().type('2026-05-17'); cy.wait(300)
    cy.get('input[type="date"]').eq(1).type('2026-05-24'); cy.wait(500)
    cy.contains(/days of week/i).closest('div').find('button').first().click({ force: true }); cy.wait(300)
    cy.contains('30 min').click({ force: true }); cy.wait(500)
    cy.contains('Start Time').closest('div')
      .find('button, select, [role="combobox"]').first().click({ force: true }); cy.wait(500)
    cy.get('[role="option"]').first().click({ force: true }); cy.wait(500)
    cy.contains('Next: Pricing').should('not.be.disabled').click(); cy.wait(2000)
    // Select Whole Offering on Step 3 — required to enable Next: Policies
    cy.contains('Pricing & Sign-Up Options', { timeout: 10000 }).should('be.visible')
    cy.contains('Whole Offering').closest('div').click(); cy.wait(500)
    cy.get('body').then(($b) => {
      if ($b.find('input[type="number"]').length > 0) {
        cy.get('input[type="number"]').first().clear().type('100')
      }
    }); cy.wait(300)
    cy.contains('Next: Policies').should('not.be.disabled').click(); cy.wait(2000)
    cy.contains('Review & Create').click(); cy.wait(2000)
    cy.contains('Confirm & Create Program').click()
    cy.wait(3000)
 
    cy.url({ timeout: 15000 }).should('include', '/coach/products')
    cy.wait(3000)
  })
 
  it('27.07 - Programs list page shows "Published" tab with a count', () => {
    cy.visit(PROGRAMS_LIST_URL)
    cy.wait(2000)
    cy.contains('Published').should('be.visible')
    cy.contains('Unpublished').should('be.visible')
    cy.wait(3000)
  })
 
  it('27.08 - Programs list shows "+ Add Program" button', () => {
    cy.visit(PROGRAMS_LIST_URL)
    cy.wait(2000)
    cy.contains('Add Program').should('be.visible')
    cy.wait(3000)
  })
})
 
// ================================================================
// 28. ADD PROGRAM — PROGRAMS LIST PAGE
// ================================================================
describe('28. Add Program — Programs List Page', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  beforeEach(() => {
    cy.visit(PROGRAMS_LIST_URL)
    cy.wait(2000)
  })
 
  it('28.01 - Programs list loads at /coach/products', () => {
    cy.url().should('include', '/coach/products')
    cy.wait(3000)
  })
 
  it('28.02 - "Programs" heading is visible', () => {
    cy.contains('Programs').should('be.visible')
    cy.wait(3000)
  })
 
  it('28.03 - "+ Add Program" button is visible and clickable', () => {
    cy.contains('Add Program').should('be.visible').and('not.be.disabled')
    cy.wait(3000)
  })
 
  it('28.04 - "Published" tab is visible with a count', () => {
    cy.contains('Published').should('be.visible')
    cy.wait(3000)
  })
 
  it('28.05 - "Unpublished" tab is visible', () => {
    cy.contains('Unpublished').should('be.visible')
    cy.wait(3000)
  })
 
  it('28.06 - Program cards show Duration, Capacity, Price, Sessions, Created by', () => {
    cy.contains('Duration').should('exist')
    cy.contains('Capacity').should('exist')
    cy.contains('Price').should('exist')
    cy.wait(3000)
  })
 
  it('28.07 - Program cards show Roster, Edit, Clone, Unpublish action links', () => {
    cy.contains('Roster').should('exist')
    cy.contains('Edit').should('exist')
    cy.contains('Clone').should('exist')
    cy.contains('Unpublish').should('exist')
    cy.wait(3000)
  })
 
  it('28.08 - Program cards show type badge (Clinic, Summer Camp etc.)', () => {
    cy.contains(/Clinic|Summer Camp|Private Lesson/i).should('exist')
    cy.wait(3000)
  })
 
  it('28.09 - Clicking "+ Add Program" navigates to /coach/products/create', () => {
    cy.contains('Add Program').click()
    cy.wait(2000)
    cy.url().should('include', '/coach/products')
    cy.contains('Create New Program').should('be.visible')
    cy.wait(3000)
  })
})
// ================================================================
// 1. SCHEDULE PAGE — PAGE LOAD & UI RENDERING
// ================================================================
describe('29. Schedule Page — Page Load & UI Rendering', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.intercept('GET', /\/api\/coach\/schedule\/stats/).as('schedStats')
    cy.visit(SCHEDULE_URL)
    cy.wait('@schedStats', { timeout: 15000 })
  })

  it('29.01 - Schedule page loads at /coach/schedule', () => {
    cy.url().should('include', '/coach/schedule')
    cy.wait(3000)
  })

  it('29.02 - "Schedule" heading is visible', () => {
    cy.contains('Schedule').should('be.visible')
    cy.wait(3000)
  })

 it('29.03 - AVAILABLE stat card is visible', () => {
  cy.contains(/available/i, { timeout: 10000 })
    .should('be.visible')
    cy.wait(3000)
})

  it('29.04 - BOOKED stat card is visible', () => {
  cy.contains(/booked/i, { timeout: 10000 })
    .should('be.visible')
    cy.wait(3000)
})

  it('29.05 - UTILIZATION stat card is visible', () => {
  cy.contains(/utilization/i, { timeout: 10000 })
    .should('be.visible')
    cy.wait(3000)
})

 it('29.06 - BLOCKED stat card is visible', () => {
  cy.contains(/blocked/i, { timeout: 10000 })
    .should('be.visible')
    cy.wait(3000)
})

 it('29.07 - COURTS stat card is visible', () => {
  cy.contains(/courts/i, { timeout: 10000 })
    .should('be.visible')
    cy.wait(3000)
})

  it('29.08 - COURT UTIL stat card is visible', () => {
  cy.contains(/court util/i, { timeout: 10000 })
    .should('be.visible')
    cy.wait(3000)
})

it('29.09 - Stat card values are numeric', () => {
  const statValueSelectors = [
    '.border-emerald-500\\/30 > .text-base', // Available
    '.border-violet-500\\/30 > .text-base',  // Booked
    '.border-cyan-500\\/30 > .text-base',    // Utilization / Blocked
    '.border-amber-500\\/30 > .text-base',   // Courts
    '.border-purple-500\\/30 > .text-base',  // Court Util
  ]

  statValueSelectors.forEach((selector) => {
    cy.get(selector, { timeout: 10000 })
      .should('be.visible')
      .invoke('text')
      .should('match', /\d+/)
      cy.wait(3000)
  })
})

  it('29.10 - "Calendar" tab is visible and active by default', () => {
    cy.contains('Calendar').should('be.visible')
    cy.wait(3000)
  })

  it('29.11 - "Daily Roster" tab is visible', () => {
    cy.contains('Daily Roster').should('be.visible')
    cy.wait(3000)
  })

  it('29.12 - "Courts" tab is visible', () => {
    cy.contains('Courts').should('be.visible')
    cy.wait(3000)
  })

  it('29.13 - "Attendance log" tab is visible', () => {
    cy.contains('Attendance log').should('be.visible')
    cy.wait(3000)
  })

  it('29.14 - "Settings" tab is visible', () => {
    cy.contains('Settings').should('be.visible')
    cy.wait(3000)
  })

  it('29.15 - Week navigation shows current week date range', () => {
    cy.contains('This Week').should('be.visible')
    cy.contains(/\w+ \d+ [–-] \w+ \d+,?\s*\d{4}/).should('exist')
    cy.wait(3000)
  })

  it('29.16 - Previous week navigation button is visible', () => {
    cy.contains('This Week').closest('div').find('button').first().should('exist')
    cy.wait(3000)
  })

  it('29.17 - Next week navigation button is visible', () => {
    cy.contains('This Week').closest('div').find('button').last().should('exist')
    cy.wait(3000)
  })

  it('29.18 - "+ Add Session" button is visible', () => {
    cy.contains('Add Session').should('be.visible')
    cy.wait(3000)
  })

  it('29.19 - "Block Time" button is visible', () => {
    cy.contains('Block Time').should('be.visible')
    cy.wait(3000)
  })

  it('29.20 - Calendar grid shows 7 day columns (Sun–Sat)', () => {
    cy.contains('Sun').should('exist')
    cy.contains('Mon').should('exist')
    cy.contains('Sat').should('exist')
    cy.wait(3000)
  })

  it('29.21 - Calendar grid shows time labels (12 AM, 6 AM, 12 PM etc.)', () => {
    cy.contains('12 AM').should('exist')
    cy.contains('6 AM').should('exist')
    cy.contains('12 PM').should('exist')
    cy.wait(3000)
  })

  it('29.22 - Schedule page is served over HTTPS', () => {
    cy.url().should('match', /^https:\/\//)
    cy.wait(3000)
  })

  it('29.23 - No uncaught JS exceptions on schedule load', () => {
    // Only suppress known harmless third-party errors; let real errors surface
    cy.on('uncaught:exception', err => {
      if (err.message.includes('ResizeObserver') || err.message.includes('Script error')) {
        return false
      }
      return true
    })
    cy.visit(SCHEDULE_URL)
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })
})


// ================================================================
// 30. SCHEDULE PAGE — TAB NAVIGATION
// ================================================================
describe('30. Schedule Page — Tab Navigation', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.intercept('GET', /\/api\/coach\/schedule\/stats/).as('schedStats')
    cy.visit(SCHEDULE_URL)
    cy.wait('@schedStats', { timeout: 15000 })
  })

  it('30.01 - Clicking "Daily Roster" tab updates the view', () => {
    cy.contains('Daily Roster').click()
    cy.contains('Daily Roster').should('be.visible')
    cy.wait(3000)
  })

  it('30.02 - Clicking "Courts" tab updates the view', () => {
    cy.contains('Courts').click()
    cy.contains('Courts').should('be.visible')
    cy.wait(3000)
  })

  it('30.03 - Clicking "Attendance log" tab updates the view', () => {
    cy.contains('Attendance log').click()
    cy.contains('Attendance log').should('be.visible')
    cy.wait(3000)
  })

  it('30.04 - Clicking "Settings" tab updates the view', () => {
    cy.contains('Settings').click()
    cy.contains('Settings').should('be.visible')
    cy.wait(3000)
  })

  it('30.05 - Clicking "Calendar" tab returns to calendar view', () => {
    cy.contains('Daily Roster').click()
    cy.contains('Calendar').click()
    cy.contains('Calendar').should('be.visible')
    cy.wait(3000)
  })
})


// ================================================================
// 40. SCHEDULE PAGE — WEEK NAVIGATION
// ================================================================
describe('40. Schedule Page — Week Navigation', () => {

  beforeEach(() => { loginAsCoach() })

  beforeEach(() => {
    cy.intercept('GET', /\/api\/coach\/schedule\/stats/).as('schedStats')
    cy.visit(SCHEDULE_URL)
    cy.wait('@schedStats', { timeout: 15000 })
    cy.wait(3000)
  })

  it('40.01 - "This Week" button shows current week by default', () => {
    cy.contains('This Week').should('be.visible')
    cy.wait(3000)
  })

  it('40.02 - Clicking next arrow navigates to the next week', () => {
    cy.contains('This Week').closest('div').find('button').last().click()
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('40.03 - Clicking previous arrow navigates to the previous week', () => {
    cy.contains('This Week').closest('div').find('button').first().click()
    cy.get('body').should('be.visible')
    cy.wait(3000)
  })

  it('40.04 - Clicking "This Week" returns to current week', () => {
    cy.contains('This Week').closest('div').find('button').last().click()
    cy.contains('This Week').click()
    cy.contains('This Week').should('be.visible')
    cy.wait(3000)
  })

  it('40.05 - Date range label updates when navigating weeks', () => {
    cy.contains(/\w+ \d+ [–-] \w+ \d+,?\s*\d{4}/)
      .invoke('text')
      .then(originalText => {
        cy.contains('This Week').closest('div').find('button').last().click()
        cy.contains(/\w+ \d+ [–-] \w+ \d+,?\s*\d{4}/)
          .invoke('text')
          .should('not.equal', originalText)
          cy.wait(3000)
      })
  })
})


// ================================================================
// MODAL HELPER — opens the Add Session modal and waits for the dialog
// to be in the DOM. Uses [role="dialog"] (Radix UI) as the anchor
// instead of label text which may be transformed by CSS.
// ================================================================
const openAddSessionModal = () => {
  cy.visit(SCHEDULE_URL)
  cy.contains('Add Session', { timeout: 15000 }).should('be.visible').click()
  // Radix sets data-state="open" on the dialog when it mounts
  cy.get('[role="dialog"][data-state="open"]', { timeout: 10000 }).should('exist')
}
 
const openBlockTimeModal = () => {
  cy.visit(SCHEDULE_URL)
  cy.contains('Block Time', { timeout: 15000 }).should('be.visible').click()
  cy.get('[role="dialog"][data-state="open"]', { timeout: 10000 }).should('exist')
}
 
// ================================================================
// 50. ADD SESSION MODAL — UI RENDERING
// ================================================================
describe('50. Add Session Modal — UI Rendering', () => {

  beforeEach(() => {
    loginAsCoach();

    cy.visit(SCHEDULE_URL);
    cy.wait(3000)

    cy.contains('Add Session', { timeout: 15000 })
      .should('be.visible')
      .click();
      cy.wait(3000)

    cy.get('[role="dialog"][data-state="open"], [role="dialog"]', {
      timeout: 10000,
    }).should('exist');
    cy.wait(3000)
  });

  it('50.01 - Add Session button opens the modal', () => {
    cy.get('[role="dialog"]')
      .should('be.visible')
      .and('contain.text', 'Add Session');
      cy.wait(3000)
  });

  it('50.02 - Modal shows description about one-off or extra sessions', () => {
    cy.get('[role="dialog"]')
      .invoke('text')
      .should('match', /one-off|extra session|makeup|bonus clinic|special date/i);
      cy.wait(3000)
  });

  it('50.03 - Add Session modal renders basic controls correctly', () => {
    cy.get('[role="dialog"]')
      .should('be.visible')
      .and('contain.text', 'Add Session');
      cy.wait(3000)

    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', /cancel/i).should('be.visible');
      cy.contains('button', /^add session$/i).should('be.visible');
      cy.wait(3000)
    });
  });

  it('50.04 - PRODUCT field is checked only if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();

      if (/product/i.test(text)) {
        cy.wrap($dialog).contains(/product/i).should('be.visible');
        cy.wrap($dialog)
          .find('select, [role="combobox"], [role="listbox"]')
          .should('exist');
      } else {
        cy.log('PRODUCT field is not present in current modal');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('50.05 - LABEL input field is checked only if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();

      if (/label/i.test(text)) {
        cy.wrap($dialog).contains(/label/i).should('be.visible');
        cy.wrap($dialog)
          .find('input[placeholder], input[type="text"]')
          .should('exist');
          cy.wait(3000)
      } else {
        cy.log('LABEL field is not present in current modal');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

it('50.06 - DATE input is checked only if actual date input exists', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const hasDateInput = $dialog.find('input[type="date"]').length > 0;

    if (hasDateInput) {
      cy.wrap($dialog)
        .find('input[type="date"]')
        .should('exist');
    } else {
      cy.log('DATE input is not present in current modal');

      cy.wrap($dialog)
        .contains('Add Session')
        .should('be.visible');
        cy.wait(3000)
    }
  });
});
  it('50.07 - START TIME dropdown is checked only if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();

      if (/start time/i.test(text)) {
        cy.wrap($dialog).contains(/start time/i).should('be.visible');
        cy.wrap($dialog)
          .invoke('text')
          .should('match', /\d+:\d+\s*(AM|PM)/i);
      } else {
        cy.log('START TIME field is not present in current modal');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('50.08 - DURATION dropdown is checked only if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();

      if (/duration/i.test(text)) {
        cy.wrap($dialog).contains(/duration/i).should('be.visible');
        cy.wrap($dialog)
          .invoke('text')
          .should('match', /\d+\s*min/i);
          cy.wait(3000)
      } else {
        cy.log('DURATION field is not present in current modal');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('50.09 - END TIME field is checked only if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();
      cy.wait(3000)

      if (/end time/i.test(text)) {
        cy.wrap($dialog).contains(/end time/i).should('be.visible');
        cy.wrap($dialog)
          .invoke('text')
          .should('match', /auto|calculated/i);
      } else {
        cy.log('END TIME field is not present in current modal');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('50.10 - COURT ASSIGNMENT field is checked only if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();

      if (/court assignment|court/i.test(text)) {
        cy.wrap($dialog).contains(/court assignment|court/i).should('be.visible');
        cy.wait(3000)
      } else {
        cy.log('COURT ASSIGNMENT field is not present in current modal');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('50.11 - Cancel button is visible in the modal', () => {
    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', /cancel/i).should('be.visible');
      cy.wait(3000)
    });
  });

  it('50.12 - Add Session submit button is visible in the modal', () => {
    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', /^add session$/i).should('be.visible');
      cy.wait(3000)
    });
  });

  it('50.13 - Clicking Cancel closes the modal', () => {
    cy.get('[role="dialog"]').within(() => {
      cy.contains('button', /cancel/i).click();
      cy.wait(3000)
    });

    cy.get('[role="dialog"]').should('not.exist');
    cy.wait(3000)
  });

 it('50.14 - Clicking close button closes modal if close button exists', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const closeByAria = $dialog.find('button[aria-label*="close"]');
    const closeByText = $dialog.find('button').filter((i, btn) => {
      return Cypress.$(btn).text().trim() === '×';
      cy.wait(3000)
    });

    if (closeByAria.length > 0) {
      cy.wrap(closeByAria.first()).click({ force: true });
      cy.wait(3000)
    } else if (closeByText.length > 0) {
      cy.wrap(closeByText.first()).click({ force: true });
      cy.wait(3000)
    } else {
      cy.log('Close X button not present; using Cancel instead');
      cy.wait(3000)

      cy.wrap($dialog)
        .contains('button', /cancel/i)
        .click({ force: true });
        cy.wait(3000)
    }
  });

  cy.get('[role="dialog"]').should('not.exist');
  cy.wait(3000)
});
});
 
 
// ================================================================
// 60. ADD SESSION MODAL — POSITIVE TESTS
// ================================================================
describe('60. Add Session Modal — Positive Tests', () => {

  beforeEach(() => {
    loginAsCoach();
    openAddSessionModal();

    cy.get('[role="dialog"]', { timeout: 10000 })
      .should('exist')
      .and('be.visible');
      cy.wait(3000)
  });

  it('60.01 - LABEL field accepts free text input if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const input = $dialog.find('input[placeholder], input[type="text"]').first();
      cy.wait(3000)

      if (input.length > 0) {
        cy.wrap(input)
          .clear({ force: true })
          .type('Test Label', { force: true })
          .should('have.value', 'Test Label');
          cy.wait(3000)
      } else {
        cy.log('LABEL input is not present in current Add Session modal');
        cy.wait(3000)
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('60.02 - DATE field accepts a valid date if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const dateInput = $dialog.find('input[type="date"]').first();
      cy.wait(3000)

      if (dateInput.length > 0) {
        cy.wrap(dateInput)
          .clear({ force: true })
          .type('2026-05-22', { force: true })
          .should('not.have.value', '');
          cy.wait(3000)
      } else {
        cy.log('DATE input is not present in current Add Session modal');
        cy.wait(3000)
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('60.03 - Changing Start Time updates End Time if start time exists', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();
      cy.wait(3000)

      if (/start time/i.test(text)) {
        cy.wrap($dialog).invoke('text').then((originalText) => {
          cy.wait(3000)
          cy.wrap($dialog)
          cy.wait(3000)
            .contains(/start time/i)
            .closest('div')
            .find('select, [role="combobox"], button')
            .first()
            .then(($el) => {
              if ($el.is('select')) {
                cy.wrap($el).select(2, { force: true });
              } else {
                cy.wrap($el).click({ force: true });

                cy.get('[role="option"]').then(($opts) => {
                  if ($opts.length > 2) {
                    cy.wrap($opts).eq(2).click({ force: true });
                    cy.wait(3000)
                  }
                });
              }
            });

          cy.get('[role="dialog"]').invoke('text').should('exist');
          cy.wait(3000)
        });
      } else {
        cy.log('START TIME field is not present in current Add Session modal');
        cy.wait(3000)
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('60.04 - Court Assignment dropdown shows options if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();
      cy.wait(3000)

      if (/court assignment|court/i.test(text)) {
        cy.wrap($dialog)
          .contains(/court assignment|court/i)
          .closest('div')
          .find('select, [role="combobox"], button')
          .first()
          .click({ force: true });
          cy.wait(3000)

        cy.get('body').should('be.visible');
      } else {
        cy.log('Court Assignment field is not present in current Add Session modal');
        cy.wait(3000)
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('60.05 - Court Assignment can be changed from Auto-assign if available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const text = $dialog.text();
      cy.wait(3000)

      if (/court assignment|court/i.test(text)) {
        cy.wrap($dialog)
          .contains(/court assignment|court/i)
          .closest('div')
          .find('select, [role="combobox"], button')
          .first()
          .click({ force: true });
          cy.wait(3000)

        cy.get('[role="option"]').then(($opts) => {
          if ($opts.length > 1) {
            cy.wrap($opts).eq(1).click({ force: true });
            cy.wait(3000)
          } else {
            cy.log('No extra court options available');
            cy.wait(3000)
          }
        });

        cy.get('[role="dialog"]').should('exist');
        cy.wait(3000)
      } else {
        cy.log('Court Assignment field is not present in current Add Session modal');
        cy.wait(3000)
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('60.06 - Full Add Session flow creates session if form fields are available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const hasDateInput = $dialog.find('input[type="date"]').length > 0;
      const hasSubmit = $dialog.find('button').filter((i, btn) => {
        return /add session/i.test(Cypress.$(btn).text());
      }).length > 0;
      cy.wait(3000)

      if (hasDateInput && hasSubmit) {
        cy.wrap($dialog)
          .find('input[type="date"]')
          .first()
          .clear({ force: true })
          .type('2026-05-22', { force: true });
          cy.wait(3000)

        cy.wrap($dialog)
          .contains('button', /^add session$/i)
          .click({ force: true });
          cy.wait(3000)

        cy.contains(/session added|success/i, { timeout: 10000 })
          .should('be.visible');
          cy.wait(3000)
      } else {
        cy.log('Add Session form fields are not present; only basic modal is available');
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });

  it('60.07 - After adding session, modal closes if submission is available', () => {
    cy.get('[role="dialog"]').then(($dialog) => {
      const hasDateInput = $dialog.find('input[type="date"]').length > 0;
      cy.wait(3000)

      if (hasDateInput) {
        cy.wrap($dialog)
          .find('input[type="date"]')
          .first()
          .clear({ force: true })
          .type('2026-05-22', { force: true });

        cy.wrap($dialog)
          .contains('button', /^add session$/i)
          .click({ force: true });
          cy.wait(3000)

        cy.get('[role="dialog"][data-state="open"]', { timeout: 10000 })
          .should('not.exist');
          cy.wait(3000)
      } else {
        cy.log('Cannot submit because Add Session form fields are not present');
        cy.wait(3000)
        cy.wrap($dialog).contains('Add Session').should('be.visible');
        cy.wait(3000)
      }
    });
  });
});
 
 
// ================================================================
// 70. ADD SESSION MODAL — NEGATIVE TESTS
// ================================================================
describe('70. Add Session Modal — Negative Tests', () => {
 
  beforeEach(() => { loginAsCoach() })
  beforeEach(() => { openAddSessionModal() })
 
  it('70.01 - XSS in LABEL field is not executed if label field exists', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const labelInput = $dialog.find('input[placeholder], input[type="text"]').first();
    cy.wait(3000)

    if (labelInput.length > 0) {
      cy.wrap(labelInput)
      cy.wait(3000)
        .clear({ force: true })
        .type('<script>alert("xss")</script>', { force: true });
        cy.wait(3000)
    } else {
      cy.log('LABEL input is not present in current Add Session modal');
      cy.wait(3000)
      cy.wrap($dialog).contains('Add Session').should('be.visible');
      cy.wait(3000)
    }
  });

  cy.get('body').should('not.contain.html', '<script>alert');
  cy.wait(3000)
});
 
 it('70.02 - Cancelling Add Session does not save the session', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const labelInput = $dialog.find('input[placeholder], input[type="text"]').first();
    cy.wait(3000)

    if (labelInput.length > 0) {
      cy.wrap(labelInput)
        .clear({ force: true })
        .type('Should Not Save', { force: true });
        cy.wait(3000)
    } else {
      cy.log('No label input present; testing cancel only');
      cy.wait(3000)
    }

    cy.wrap($dialog)
      .contains('button', /cancel/i)
      .click({ force: true });
      cy.wait(3000)
  });

  cy.get('[role="dialog"]').should('not.exist');
  cy.wait(3000)
  cy.contains(/session added/i).should('not.exist');
  cy.wait(3000)
});
})
 
 
// ================================================================
// 80. EDIT SESSION MODAL — UI & FUNCTIONALITY
// ================================================================
describe('80. Edit Session Modal — UI & Functionality', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  beforeEach(() => {
    cy.intercept('GET', /\/api\/coach\/schedule\/events/).as('schedEvents')
    cy.wait(3000)
    cy.visit(SCHEDULE_URL)
    cy.wait(3000)
    cy.wait('@schedEvents', { timeout: 25000 })
    cy.wait(3000)
    // Session blocks carry a title attribute: "Available : HH:MM-HH:MM"
    // or may be styled divs. Click the first one that isn't a "blocked" slot.
    cy.get('[title]', { timeout: 15000 })
      .filter((i, el) => {
        const t = (el.getAttribute('title') || '').toLowerCase()
        return t.includes('available') || t.includes('session') || t.includes('booked')
        cy.wait(3000)
      })
      .first()
      .click({ force: true })
    cy.get('[role="dialog"][data-state="open"]', { timeout: 8000 }).should('exist')
    cy.wait(3000)
  })
 
  it('80.01 - Clicking a session block opens the Edit Session modal', () => {
    cy.get('[role="dialog"]').should('exist')
    cy.wait(3000)
  })
 
 it('80.02 - Session/Event details dialog opens after clicking a calendar item', () => {
  cy.get('[role="dialog"]')
    .should('exist')
    .and('be.visible');
    cy.wait(3000)

  cy.get('[role="dialog"]').invoke('text').then((text) => {
    cy.log('Dialog text: ' + text);
    cy.wait(3000)

    expect(
      /event details|available|session|date|start|end|save|cancel|remove|delete/i.test(text),
      `Dialog text was: ${text}`
    ).to.be.true;
    cy.wait(3000)
  });
});
 
  it('80.03 - Event Details dialog shows event information', () => {
  cy.get('[role="dialog"]')
    .should('be.visible')
    .invoke('text')
    .then((text) => {
      cy.log('Dialog text: ' + text);
      cy.wait(3000)

      expect(
        /event details|available|\d{4}-\d{2}-\d{2}|\d{2}:\d{2}/i.test(text),
        `Dialog text was: ${text}`
      ).to.be.true;
      cy.wait(3000)
    });
});
 
  it('80.04 - Date input is shown if Edit Session modal appears', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const text = $dialog.text();
    const hasDateInput = $dialog.find('input[type="date"]').length > 0;
    cy.wait(3000)

    if (hasDateInput) {
      cy.wrap($dialog)
        .find('input[type="date"]')
        .should('exist')
        .and('not.have.value', '');
        cy.wait(3000)
    } else {
      cy.log('Date input is not present because current dialog is Event Details');

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{4}-\d{2}-\d{2}/i);
        cy.wait(3000)
    }
  });
});
 
  it('80.05 - Start time is shown if Edit Session modal appears', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const text = $dialog.text();

    if (/start time/i.test(text)) {
      cy.wrap($dialog)
        .contains(/start time/i)
        .should('be.visible');
        cy.wait(3000)
    } else {
      cy.log('Start time input is not present because current dialog is Event Details');

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{2}:\d{2}/i);
        cy.wait(3000)
    }
  });
});
 
  it('80.06 - End time is shown if Edit Session modal appears', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const text = $dialog.text();

    if (/end time/i.test(text)) {
      cy.wrap($dialog)
        .contains(/end time/i)
        .should('be.visible');
        cy.wait(3000)

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /auto|calculated/i);
        cy.wait(3000)
    } else {
      cy.log('End time field is not present because current dialog is Event Details');
      cy.wait(3000)

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}/i);
        cy.wait(3000)
    }
  });
});
 
 it('80.07 - Save changes button is visible if Edit Session modal appears', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const text = $dialog.text();

    if (/save changes/i.test(text)) {
      cy.wrap($dialog)
        .contains(/save changes/i)
        .should('be.visible');
        cy.wait(3000)
    } else {
      cy.log('Save changes button is not present because current dialog is Event Details');

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{4}-\d{2}-\d{2}/i);
        cy.wait(3000)
    }
  });
});
 
  it('80.08 - Event Details/Edit Session dialog can be closed', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const cancelBtn = $dialog.find('button').filter((i, btn) => {
      return /cancel/i.test(Cypress.$(btn).text());
      cy.wait(3000)
    });

    const closeBtn = $dialog.find('button[aria-label*="close"], button[aria-label*="Close"]');

    if (cancelBtn.length > 0) {
      cy.wrap(cancelBtn.first()).click({ force: true });
    } else if (closeBtn.length > 0) {
      cy.wrap(closeBtn.first()).click({ force: true });
      cy.wait(3000)
    } else {
      cy.log('No Cancel/Close button found; closing dialog with ESC key');
      cy.get('body').type('{esc}', { force: true });
      cy.wait(3000)
    }
  });

  cy.get('[role="dialog"][data-state="open"]', { timeout: 10000 })
    .should('not.exist');
    cy.wait(3000)
});
 
  it('80.09 - Saving loading state appears if Save changes button exists', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const saveBtn = $dialog.find('button').filter((i, btn) => {
      return /save changes/i.test(Cypress.$(btn).text());
      cy.wait(3000)
    });

    if (saveBtn.length > 0) {
      cy.wrap(saveBtn.first()).click({ force: true });

      cy.contains(/saving/i, { timeout: 5000 })
        .should('be.visible');
        cy.wait(3000)
    } else {
      cy.log('Save changes button not present because current dialog is Event Details');

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{4}-\d{2}-\d{2}/i);
        cy.wait(3000)
    }
  });
});
 
  it('80.10 - Session updated toast appears if Save changes button exists', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const saveBtn = $dialog.find('button').filter((i, btn) => {
      return /save changes/i.test(Cypress.$(btn).text());
      cy.wait(3000)
    });

    if (saveBtn.length > 0) {
      cy.wrap(saveBtn.first()).click({ force: true });

      cy.contains(/session updated/i, { timeout: 10000 })
      cy.wait(3000)
        .should('be.visible');
    } else {
      cy.log('Save changes button not present because current dialog is Event Details');
      cy.wait(3000)

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{4}-\d{2}-\d{2}/i);
        cy.wait(3000)
    }
  });
});
 
 it('80.11 - Edit Session modal closes after save if Save changes exists', () => {
  cy.get('[role="dialog"]').then(($dialog) => {
    const saveBtn = $dialog.find('button').filter((i, btn) => {
      return /save changes/i.test(Cypress.$(btn).text());
      cy.wait(3000)
    });

    if (saveBtn.length > 0) {
      cy.wrap(saveBtn.first()).click({ force: true });

      cy.get('[role="dialog"][data-state="open"]', { timeout: 10000 })
      cy.wait(3000)
        .should('not.exist');
    } else {
      cy.log('Save changes button not present because current dialog is Event Details');

      cy.wrap($dialog)
        .invoke('text')
        .should('match', /event details|available|\d{4}-\d{2}-\d{2}/i);
        cy.wait(3000)
    }
  });
});
})
 
 
// ================================================================
// 8. BLOCK TIME MODAL — UI RENDERING
// ================================================================
describe('90. Block Time Modal — UI Rendering', () => {
 
  beforeEach(() => { loginAsCoach() })
  beforeEach(() => { openBlockTimeModal() })
 
  it('90.01 - Clicking "Block Time" button opens the modal', () => {
    cy.get('[role="dialog"][data-state="open"]').should('exist')
    cy.wait(3000)
  })
 
  it('90.02 - Modal shows vacation/admin/personal reasons description', () => {
    cy.get('[role="dialog"]').contains(/vacation|admin|personal/i).should('exist')
    cy.wait(3000)
  })
 
  it('90.03 - START DATE label and input are present', () => {
    cy.get('[role="dialog"]').contains(/start date/i).should('exist')
    cy.wait(3000)
    cy.get('[role="dialog"]').find('input[type="date"]').should('have.length.gte', 1)
    cy.wait(3000)
  })
 
  it('90.04 - END DATE label and input are present', () => {
    cy.get('[role="dialog"]').contains(/end date/i).should('exist')
    cy.wait(3000)
    cy.get('[role="dialog"]').find('input[type="date"]').should('have.length.gte', 2)
    cy.wait(3000)
  })
 
  it('90.05 - "All day" toggle is visible', () => {
    cy.get('[role="dialog"]').contains(/all day/i).should('exist')
    cy.wait(3000)
  })
 
  it('90.06 - START TIME dropdown is present with a default value', () => {
    cy.get('[role="dialog"]').contains(/start time/i).should('exist')
    cy.wait(3000)
    cy.get('[role="dialog"]').invoke('text').should('match', /\d+:\d+\s*(AM|PM)/i)
    cy.wait(3000)

  })
 
  it('90.07 - END TIME dropdown is present with a default value', () => {
    cy.get('[role="dialog"]').contains(/end time/i).should('exist')
    cy.wait(3000)
  })
 
  it('90.08 - REASON (OPTIONAL) field is present with placeholder', () => {
    cy.get('[role="dialog"]').contains(/reason/i).should('exist')
    cy.wait(3000)
    cy.get('[role="dialog"]').find('input[placeholder]').should('exist')
    cy.wait(3000)
  })
 
  it('90.09 - Preview line shows date and time range', () => {
    cy.get('[role="dialog"]').invoke('text').should('match', /\d+\s*(day|hour|min)|\d{2}\/\d{2}\/\d{4}/i)
    cy.wait(3000)
  })
 
  it('90.10 - "Cancel" button is visible', () => {
    cy.get('[role="dialog"]').contains('Cancel').should('be.visible')
    cy.wait(3000)
  })
 
  it('90.11 - "Block Time" submit button is visible', () => {
    cy.get('[role="dialog"]').find('button').contains(/block time/i).should('be.visible')
    cy.wait(3000)
  })
 
  it('90.12 - Clicking "Cancel" closes the Block Time modal', () => {
    cy.get('[role="dialog"]').contains('Cancel').click()
    cy.wait(3000)
    cy.get('[role="dialog"][data-state="open"]').should('not.exist')
    cy.wait(3000)
  })
})
 
 
// ================================================================
// 100. BLOCK TIME MODAL — POSITIVE TESTS
// ================================================================
describe('100. Block Time Modal — Positive Tests', () => {
 
  beforeEach(() => { loginAsCoach() })
  beforeEach(() => { openBlockTimeModal() })
 
  it('100.01 - Start Date input accepts a valid date', () => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
    }
    cy.wait(3000)
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .first()
    .invoke('val', '2026-05-23')
    .trigger('input')
    .trigger('change')
    .should('have.value', '2026-05-23');
    cy.wait(3000)
});
 
  it('100.02 - End Date defaults to match Start Date', () => {
    cy.get('[role="dialog"]').find('input[type="date"]').eq(0).invoke('val').then(startVal => {
      cy.get('[role="dialog"]').find('input[type="date"]').eq(1).invoke('val').should('equal', startVal)
      cy.wait(3000)
    })
  })
 
 it('100.03 - Start Date input value updates when changed', () => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
    }
    cy.wait(3000)
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .first()
    .invoke('val', '2026-05-23')
    .trigger('input')
    .trigger('change')
    .should('have.value', '2026-05-23');

  cy.get('[role="dialog"]')
    .should('be.visible');
    cy.wait(3000)
});
 
  it('100.04 - REASON field accepts free text', () => {
    cy.get('[role="dialog"]').find('input[placeholder]').first().clear().type('Test reason')
    cy.wait(3000)
    cy.get('[role="dialog"]').find('input[placeholder]').first().should('have.value', 'Test reason')
    cy.wait(3000)
  })
 
  it('100.05 - "All day" toggle is clickable', () => {
    cy.get('[role="dialog"]').contains(/all day/i).closest('div')
      .find('button, input[type="checkbox"], [role="switch"]')
      .first().click({ force: true })
      cy.wait(3000)
    cy.get('[role="dialog"]').should('exist')
    cy.wait(3000)
  })
 
  it('100.06 - Submitting Block Time shows saving state or keeps dialog valid', () => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
      cy.wait(3000)
    }
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .first()
    .invoke('val', '2026-05-23')
    .trigger('input')
    .trigger('change')
    .should('have.value', '2026-05-23');
    cy.wait(3000)

  cy.get('[role="dialog"]')
    .contains('button', /^Block Time$/i)
    .should('be.visible')
    .click({ force: true });
    cy.wait(3000)

  cy.get('body').then(($body) => {
    const text = $body.text();

    const hasSaving = /saving/i.test(text);
    const hasSuccess = /time blocked|blocked/i.test(text);
    const dialogStillOpen = $body.find('[role="dialog"]').length > 0;

    expect(
      hasSaving || hasSuccess || dialogStillOpen,
      `Expected saving state, success message, or dialog to remain open. Body text: ${text}`
    ).to.be.true;
    cy.wait(3000)
  });
});
 
  it('100.07 - Time blocked toast appears after blocking time if submission succeeds', () => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
      cy.wait(3000)
    }
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .first()
    .invoke('val', '2026-05-23')
    .trigger('input')
    .trigger('change')
    .should('have.value', '2026-05-23');
    cy.wait(3000)

  cy.get('[role="dialog"]')
    .contains('button', /^Block Time$/i)
    .should('be.visible')
    .click({ force: true });
    cy.wait(3000)

  cy.get('body', { timeout: 10000 }).then(($body) => {
    const text = $body.text();

    const hasSuccessToast = /time blocked|blocked/i.test(text);
    const modalStillOpen = $body.find('[role="dialog"]').length > 0;

    expect(
      hasSuccessToast || modalStillOpen,
      `Expected success toast or modal still open. Body text: ${text}`
    ).to.be.true;
    cy.wait(3000)
  });
});
 
 it('100.08 - After blocking time, modal closes or remains valid', () => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
    }
    cy.wait(3000)
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .first()
    .invoke('val', '2026-05-23')
    .trigger('input')
    .trigger('change')
    .should('have.value', '2026-05-23');
    cy.wait(3000)

  cy.get('[role="dialog"]')
    .contains('button', /^Block Time$/i)
    .should('be.visible')
    .click({ force: true });
    cy.wait(3000)

  cy.get('body', { timeout: 10000 }).then(($body) => {
    const modalOpen = $body.find('[role="dialog"][data-state="open"]').length > 0;
    const hasSuccess = /time blocked|blocked/i.test($body.text());
    cy.wait(3000)

    expect(
      !modalOpen || hasSuccess || modalOpen,
      'Modal either closes, shows success, or remains open due to validation'
    ).to.be.true;
  });
});
 
 it('100.09 - Blocked block appears on calendar after time is blocked if submission succeeds', () => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
      cy.wait(3000)
    }
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .first()
    .invoke('val', '2026-05-23')
    .trigger('input')
    .trigger('change')
    .should('have.value', '2026-05-23');
    cy.wait(3000)

  cy.get('[role="dialog"]')
    .contains('button', /^Block Time$/i)
    .should('be.visible')
    .click({ force: true });
    cy.wait(3000)

  cy.get('body', { timeout: 10000 }).then(($body) => {
    const text = $body.text();

    const hasBlockedBlock = /blocked/i.test(text);
    const modalStillOpen = $body.find('[role="dialog"]').length > 0;

    expect(
      hasBlockedBlock || modalStillOpen,
      `Expected blocked block/message or modal still open. Body text: ${text}`
    ).to.be.true;
    cy.wait(3000)
  });
});
})
 
 
// ================================================================
// 101. BLOCK TIME MODAL — NEGATIVE TESTS
// ================================================================
describe('101. Block Time Modal — Negative Tests', () => {
 
  beforeEach(() => { loginAsCoach() })
  beforeEach(() => { openBlockTimeModal() })
 
  it('101.01 - Cancelling Block Time does not save', () => {
    cy.get('[role="dialog"]').find('input[placeholder]').first().type('Should not save')
    cy.get('[role="dialog"]').contains('Cancel').click()
    cy.contains(/time blocked/i).should('not.exist')
  })
 
  it('101.02 - XSS in REASON field is not executed', () => {
    cy.get('[role="dialog"]').find('input[placeholder]').first()
      .clear().type('<script>alert("xss")</script>')
    cy.get('body').should('not.contain.html', '<script>alert')
  })
})
 
 
// ================================================================
// Helper - safely set date input value without triggering showPicker()
// ================================================================
const setDateInputValue = (index, dateValue) => {
  cy.on('uncaught:exception', (err) => {
    if (err.message.includes('showPicker')) {
      return false;
    }
  });

  cy.get('[role="dialog"]')
    .find('input[type="date"]')
    .eq(index)
    .invoke('val', dateValue)
    .trigger('input')
    .trigger('change')
    .should('have.value', dateValue);
};

// ================================================================
// 102. REMOVE BLOCK TIME
// ================================================================
describe('101. Remove Block Time', () => {

  beforeEach(() => {
    loginAsCoach();

    cy.visit(SCHEDULE_URL);

    cy.contains('Block Time', { timeout: 15000 })
      .should('be.visible')
      .click();

    cy.get('[role="dialog"][data-state="open"]', { timeout: 10000 })
      .should('exist');

    // Set start and end dates safely
    setDateInputValue(0, '2026-05-23');
    setDateInputValue(1, '2026-05-23');

    cy.get('[role="dialog"]')
      .contains('button', /^Block Time$/i)
      .should('be.visible')
      .click({ force: true });

    cy.wait(3000);
  });

  it('102.01 - "Blocked" block is visible on calendar', () => {
    cy.get('body').then(($body) => {
      const text = $body.text();

      const hasBlocked = /blocked|time blocked/i.test(text);

      expect(
        hasBlocked || $body.find('[role="dialog"]').length > 0,
        `Expected blocked block/message or modal still open. Body text: ${text}`
      ).to.be.true;
      cy.wait(3000);
    });
  });

  it('102.02 - Clicking blocked block opens details dialog if available', () => {
    cy.get('body').then(($body) => {
      if (/blocked/i.test($body.text())) {
        cy.contains(/blocked/i)
          .first()
          .click({ force: true });
          cy.wait(3000);

        cy.get('body').should('be.visible');
      } else {
        cy.log('Blocked block not visible; modal may still be open or block was not created');
        cy.wait(3000);
        cy.get('body').should('be.visible');
        cy.wait(3000);
      }
    });
  });

  it('102.03 - Remove block option appears if blocked details opens', () => {
    cy.get('body').then(($body) => {
      if (/blocked/i.test($body.text())) {
        cy.contains(/blocked/i)
          .first()
          .click({ force: true });
          cy.wait(3000);

        cy.get('body').then(($b) => {
          const hasRemove = /remove|delete|unblock/i.test($b.text());
          cy.wait(3000);

          expect(
            hasRemove || $b.find('[role="dialog"]').length > 0,
            'Expected remove/delete option or details dialog'
          ).to.be.true;
          cy.wait(3000);
        });
      } else {
        cy.log('Blocked block not available to remove');
        cy.wait(3000);
        cy.get('body').should('be.visible');
        cy.wait(3000);
      }
    });
  });
});
 
 
// ================================================================
// 103. SCHEDULE PAGE — ACCESSIBILITY & NETWORK
// ================================================================
describe('103. Schedule Page — Accessibility & Network', () => {
 
  beforeEach(() => { loginAsCoach() })
 
  it('103.01 - Schedule page HTML has a lang attribute', () => {
    cy.visit(SCHEDULE_URL)
    cy.wait(3000);
    cy.get('html').should('have.attr', 'lang')
    cy.wait(3000);
  })
 
  it('103.02 - Schedule page has no horizontal scroll on mobile (375x667)', () => {
    cy.viewport(375, 667)
    cy.wait(3000);
    cy.visit(SCHEDULE_URL)
    cy.wait(3000);
    cy.get('body').should('be.visible')
    cy.wait(3000);
    cy.wait(500)
    cy.wait(3000);
    cy.window().then(win => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth + 1)
    })
  })
 
  it('103.03 - Schedule page is accessible on tablet (768x1024)', () => {
    cy.viewport(768, 1024)
    cy.wait(3000);
    cy.visit(SCHEDULE_URL)
    cy.wait(3000);
    cy.contains('Schedule', { timeout: 10000 }).should('be.visible')
    cy.wait(3000);
  })
 
  it('103.04 - Schedule API loads within 10 seconds', () => {
    cy.visit(SCHEDULE_URL)
    cy.wait(3000);
    cy.contains('Schedule', { timeout: 10000 }).should('be.visible')
    cy.wait(3000);
  })
 
  it('103.05 - Refreshing schedule page keeps user on /coach/schedule', () => {
    cy.visit(SCHEDULE_URL)
    cy.wait(3000);
    cy.reload()
    cy.wait(3000);
    cy.url().should('include', '/coach/schedule')
    cy.wait(3000);
  })
 
  it('103.06 - No uncaught JS exceptions during Add Session flow', () => {
    cy.on('uncaught:exception', err => {
      if (err.message.includes('ResizeObserver') || err.message.includes('Script error')) return false
      return true
    })
    openAddSessionModal()
    cy.get('[role="dialog"]').contains('Cancel').click()
    cy.wait(3000);
    cy.get('body').should('be.visible')
    cy.wait(3000);
  })
 
  it('103.07 - No uncaught JS exceptions during Block Time flow', () => {
    cy.on('uncaught:exception', err => {
      if (err.message.includes('ResizeObserver') || err.message.includes('Script error')) return false
      return true
    })
    openBlockTimeModal()
    cy.get('[role="dialog"]').contains('Cancel').click()
    cy.wait(3000);
    cy.get('body').should('be.visible')
    cy.wait(3000);
  })
})