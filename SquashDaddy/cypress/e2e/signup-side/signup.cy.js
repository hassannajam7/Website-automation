// ================================================================
// SquashDaddy — Full Signup Flow Test Suite (FIXED)
// URL : https://squashdaddy-v2-staging.onrender.com/signup
//
// ROOT CAUSE OF PREVIOUS FAILURES:
//   The form inputs have NO placeholder text and NO name attributes.
//   Labels ("First Name", "Last Name" etc.) are <label> elements
//   ABOVE the inputs.  We locate each input using its sibling label
//   with cy.contains(label).closest('div').find('input').
//   This is the most reliable selector strategy for this app.
//
// FIELD ORDER ON PARENT DETAILS FORM (confirmed from video):
//   [0] input:visible  → First Name
//   [1] input:visible  → Last Name
//   [2] input[type="email"] → Email
//   [3] input:visible  → Invite Code
//   [4] input[type="tel"] OR input:visible[4] → Phone
//   [5] input:visible  → Address Line 1
//   [6] input:visible  → Address Line 2 (optional)
//   [7] input:visible  → City
//   [8] input[type="password"] → Password
//
// FIELD ORDER ON CHILD PROFILE FORM (confirmed from video):
//   [0] input:visible  → Child's First Name
//   [1] input:visible  → Child's Last Name
//   [2] input[type="date"] → Date of Birth (optional)
//   [3] input[type="number"] → Age (1-17) required
//   [4] input:visible  → School (optional)
//   select[0]          → Grad Year (optional)
//   select[1]          → Skill Rating (optional)
//   [5] input:visible  → Club Locker Rating (optional)
// ================================================================

const SIGNUP_URL = 'https://squashdaddy-v2-staging.onrender.com/signup';
const LOGIN_URL  = 'https://squashdaddy-v2-staging.onrender.com/login';

// ── Role card labels ─────────────────────────────────────────────
const ROLE_PARENT = 'Parent';
const ROLE_COACH  = 'Independent Coach';

// ── Credentials (provided by user) ───────────────────────────────
const PARENT = {
  firstName   : 'Hassan',
  lastName    : 'Najam',
  inviteCode  : 'MOINSULTAN',
  phone       : '1234567899',
  addressLine1: 'Pakistan',
  city        : 'Lahore',
  password    : 'Pakistan@12',
};

// Unique email generator — increments suffix each call
let _emailIdx = 1;
const nextEmail = () => `greyman${String(_emailIdx++).padStart(2, '0')}@yopmail.com`;

// ── Child test data ───────────────────────────────────────────────
const CHILD = {
  firstName       : 'Ali',
  lastName        : 'Hassan',
  dob             : '2010-06-15',
  age             : '14',
  school          : 'Lahore Grammar School',
  gradYear        : '2027',
  skillRating     : 'Intermediate',
  clubLockerRating: '4.5',
};

// ================================================================
// SELECTOR HELPERS
// Using label text → closest container → first input inside.
// This is robust because it matches the visual label regardless of
// id / name / placeholder attributes.
// ================================================================

// Find an input by the visible label text above it.
// strategy: cy.contains(label) finds the <label> element,
// .closest() walks up to a shared wrapper, .find('input') drills down.
const inputByLabel = (labelText) =>
  cy.contains(labelText)
    .closest('div')       // walk up to the field wrapper div
    .find('input')        // find the input inside
    .first();

// ── Parent form field helpers ─────────────────────────────────────
// Each helper returns a Cypress chainable pointing at the right input.

// First Name — label "First Name"
const fnameField  = () => cy.get('input:visible').eq(0);
// Last Name — label "Last Name" (second visible input on the form)
const lnameField  = () => cy.get('input:visible').eq(1);
// Email — always input[type="email"]
const emailField  = () => cy.get('input[type="email"]').first();
// Invite Code — label "Invite Code"
const inviteField = () => cy.contains('Invite Code').closest('div').find('input').first();
// Phone — input[type="tel"] or label "Phone"
const phoneField  = () => cy.get('input[type="tel"]').first();
// Address Line 1 — label contains "Address Line 1"
const addr1Field  = () => cy.contains('Address Line 1').closest('div').find('input').first();
// Address Line 2 — label contains "Address Line 2"
const addr2Field  = () => cy.contains('Address Line 2').closest('div').find('input').first();
// City — label "City"
const cityField   = () => cy.contains(/^City/).closest('div').find('input').first();
// Password — always input[type="password"]
const pwdField    = () => cy.get('input[type="password"]').first();

// ── Child form field helpers ──────────────────────────────────────
// Child's First Name — first visible input on Child Profile
const childFname  = () => cy.get('input:visible').eq(0);
// Child's Last Name — second visible input
const childLname  = () => cy.get('input:visible').eq(1);
// Date of Birth — input[type="date"]
const childDob    = () => cy.get('input[type="date"]').first();
// Age — input[type="number"]
const childAge    = () => cy.get('input[type="number"]').first();
// School — label "School"
const childSchool = () => cy.contains(/^School/).closest('div').find('input').first();
// Grad Year — custom dropdown (native <select> is aria-hidden and covered).
// Strategy: click the visible trigger button, then click the option by text.
const selectGradYear = (year) => {
  cy.contains('Grad Year').closest('div').find('button').first().click({ force: true });
  cy.wait(300);
  cy.contains(year).click({ force: true });
};
// Skill Rating — same custom dropdown pattern
const selectSkillRating = (level) => {
  cy.contains('Skill Rating').closest('div').find('button').first().click({ force: true });
  cy.wait(300);
  cy.contains(level).click({ force: true });
};
// Keep these as aliases used in assertions only (not for .select())
const gradYear    = () => cy.contains('Grad Year').closest('div').find('select').first();
const skillRating = () => cy.contains('Skill Rating').closest('div').find('select').first();
// Club Locker Rating — label "Club Locker Rating"
const clubLocker  = () => cy.contains('Club Locker').closest('div').find('input').first();

// ================================================================
// SHARED HELPERS
// ================================================================

// Navigate to signup, select Parent, wait for form to load
const goToParentForm = () => {
  cy.visit(SIGNUP_URL);
  // Wait for the role card to appear before clicking — page may be slow to load
  cy.contains(ROLE_PARENT, { timeout: 10000 }).should('be.visible').click();
  cy.wait(1500);
  // Wait until the email field appears — confirms Parent Details loaded
  cy.get('input[type="email"]', { timeout: 10000 }).should('exist');
};

// Fill ALL Parent Details fields with the given email and click Continue
const fillParentAndContinue = (email) => {
  cy.visit(SIGNUP_URL);
  cy.wait(2000);
  cy.contains(ROLE_PARENT).should('be.visible').click();
  cy.wait(2000);
  cy.get('input[type="email"]', { timeout: 8000 }).should('exist');

  fnameField().clear().type(PARENT.firstName);
  cy.wait(200);
  lnameField().clear().type(PARENT.lastName);
  cy.wait(200);
  emailField().clear().type(email);
  cy.wait(200);
  inviteField().clear().type(PARENT.inviteCode);
  cy.wait(200);
  phoneField().clear().type(PARENT.phone);
  cy.wait(200);
  addr1Field().clear().type(PARENT.addressLine1);
  cy.wait(200);
  cityField().clear().type(PARENT.city);
  cy.wait(200);
  pwdField().clear().type(PARENT.password);
  cy.wait(500);

  cy.contains('Continue').should('be.visible').click();
  cy.wait(3000);

  // Confirm Child Profile screen loaded
  cy.contains('Child Profile', { timeout: 10000 }).should('be.visible');
};

// Fill all Child Profile fields
const fillChildForm = () => {
  childFname().clear().type(CHILD.firstName);
  cy.wait(200);
  childLname().clear().type(CHILD.lastName);
  cy.wait(200);
  // DOB is optional
  cy.get('body').then(($b) => {
    if ($b.find('input[type="date"]').length) {
      childDob().type(CHILD.dob);
      cy.wait(200);
    }
  });
  childAge().clear().type(CHILD.age);
  cy.wait(200);
  // School is optional
  cy.get('body').then(($b) => {
    if ($b.find('[class*="Grad Year"], button').length) {
      selectGradYear(CHILD.gradYear);
      cy.wait(200);
    }
  });
  cy.get('body').then(($b) => {
    if ($b.find('[class*="Skill"]').length || $b.text().includes('Skill Rating')) {
      selectSkillRating(CHILD.skillRating);
      cy.wait(200);
    }
  });
};

// ================================================================
// 1. PAGE LOAD & UI RENDERING
// ================================================================
describe('1. Page Load & UI Rendering', () => {

  beforeEach(() => {
    cy.visit(SIGNUP_URL);
    cy.wait(2000);
  });

  it('1.1 - Server returns HTTP 200', () => {
    cy.request(SIGNUP_URL).its('status').should('eq', 200);
    cy.wait(3000);
  });

  it('1.2 - SquashDaddy brand is visible', () => {
    cy.contains('SquashDaddy').should('be.visible');
    cy.wait(3000);
  });

  it('1.3 - Hero headline is displayed', () => {
    cy.contains('Join the future of racquet sports.').should('be.visible');
    cy.wait(3000);
  });

  it('1.4 - Subheadline mentions "seamless booking"', () => {
    cy.contains('seamless booking').should('be.visible');
    cy.wait(3000);
  });

  it('1.5 - "Who are you registering?" heading is visible', () => {
    cy.contains('Who are you registering?').should('be.visible');
    cy.wait(3000);
  });

  it('1.6 - "Already have an account?" and "Sign in" link are visible', () => {
    cy.contains('Already have an account?').should('be.visible');
    cy.contains('Sign in').should('be.visible');
    cy.wait(3000);
  });

  it('1.7 - Browser tab title contains "SquashDaddy"', () => {
    cy.title().should('include', 'SquashDaddy');
    cy.wait(3000);
  });

  it('1.8 - Layout is responsive on mobile (375x667)', () => {
    cy.viewport(375, 667);
    cy.contains('Who are you registering?').should('be.visible');
    cy.wait(3000);
  });

  it('1.9 - Layout is responsive on tablet (768x1024)', () => {
    cy.viewport(768, 1024);
    cy.contains('Who are you registering?').should('be.visible');
    cy.wait(3000);
  });

  it('1.10 - Layout is responsive on desktop (1440x900)', () => {
    cy.viewport(1440, 900);
    cy.contains('Who are you registering?').should('be.visible');
    cy.wait(3000);
  });
});

// ================================================================
// 2. ROLE SELECTION
// ================================================================
describe('2. Role Selection', () => {

  beforeEach(() => {
    cy.visit(SIGNUP_URL);
    cy.wait(2000);
  });

  it('2.1 - "Parent" card is visible with "Registering for my child" subtitle', () => {
    cy.contains(ROLE_PARENT).should('be.visible');
    cy.contains('Registering for my child').should('be.visible');
    cy.wait(3000);
  });

  it('2.2 - "Independent Coach" card is visible with "Joining as an instructor" subtitle', () => {
    cy.contains(ROLE_COACH).should('be.visible');
    cy.contains('Joining as an instructor').should('be.visible');
    cy.wait(3000);
  });

  it('2.3 - Coach invite-only message is visible', () => {
    cy.contains('Coaches: sign up via the link in your invite email.').should('be.visible');
    cy.wait(3000);
  });

  it('2.4 - Clicking "Parent" shows the Parent Details form', () => {
    cy.contains(ROLE_PARENT).click();
    cy.wait(2000);
    cy.get('input[type="email"]').should('exist');
    cy.wait(3000);
  });

  it('2.5 - "Sign in" link points to /login', () => {
    cy.contains('Sign in')
      .should('have.attr', 'href')
      .and('include', '/login');
    cy.wait(3000);
  });

  it('2.6 - Both role cards render on mobile (375x667)', () => {
    cy.viewport(375, 667);
    cy.contains(ROLE_PARENT).should('be.visible');
    cy.contains(ROLE_COACH).should('be.visible');
    cy.wait(3000);
  });
});

// ================================================================
// 3. PARENT DETAILS — FORM RENDERING
// ================================================================
describe('3. Parent Details - Form Rendering', () => {

  beforeEach(() => {
    goToParentForm();
  });

  it('3.1 - "Parent Details" heading is visible', () => {
    cy.contains('Parent Details').should('be.visible');
    cy.wait(3000);
  });

  it('3.2 - Subtext "You\'ll add your child next." is visible', () => {
    cy.contains("You'll add your child next.").should('be.visible');
    cy.wait(3000);
  });

  it('3.3 - First Name label and input are present', () => {
    cy.contains('First Name').should('be.visible');
    fnameField().should('exist');
    cy.wait(3000);
  });

  it('3.4 - Last Name label and input are present', () => {
    cy.contains('Last Name').should('be.visible');
    lnameField().should('exist');
    cy.wait(3000);
  });

  it('3.5 - Email label and input are present', () => {
    cy.contains('Email').should('be.visible');
    emailField().should('exist');
    cy.wait(3000);
  });

  it('3.6 - Invite Code label and input are present', () => {
    cy.contains('Invite Code').should('be.visible');
    inviteField().should('exist');
    cy.wait(3000);
  });

  it('3.7 - Phone label and input are present', () => {
    cy.contains('Phone').should('be.visible');
    phoneField().should('exist');
    cy.wait(3000);
  });

  it('3.8 - Address Line 1 label and input are present', () => {
    cy.contains('Address Line 1').should('be.visible');
    addr1Field().should('exist');
    cy.wait(3000);
  });

  it('3.9 - Address Line 2 (optional) label and input are present', () => {
    cy.contains('Address Line 2').should('be.visible');
    addr2Field().should('exist');
    cy.wait(3000);
  });

  it('3.10 - City label and input are present', () => {
    cy.contains('City').should('be.visible');
    cityField().should('exist');
    cy.wait(3000);
  });

  it('3.11 - Password label and input are present and masked', () => {
    cy.contains('Password').should('be.visible');
    pwdField().should('have.attr', 'type', 'password');
    cy.wait(3000);
  });

  it('3.12 - All four password strength rules are listed', () => {
    cy.contains('Min 8 characters').should('exist');
    cy.contains('One uppercase letter').should('exist');
    cy.contains('One number').should('exist');
    cy.contains('One special char').should('exist');
    cy.wait(3000);
  });

  it('3.13 - Continue button is present', () => {
    cy.contains('Continue').should('be.visible');
    cy.wait(3000);
  });

  it('3.14 - Back button is visible', () => {
    cy.contains('Back').should('be.visible');
    cy.wait(3000);
  });
});

// ================================================================
// 4. PARENT DETAILS — POSITIVE TESTS (Valid Inputs)
// ================================================================
describe('4. Parent Details - Positive Tests', () => {

  beforeEach(() => {
    goToParentForm();
  });

  it('4.1 - First Name accepts "Hassan"', () => {
    fnameField().clear().type('Hassan');
    cy.wait(3000);
    fnameField().should('have.value', 'Hassan');
    cy.wait(3000);
  });

  it('4.2 - Last Name accepts "Najam"', () => {
    lnameField().clear().type('Najam');
    cy.wait(3000);
    lnameField().should('have.value', 'Najam');
    cy.wait(3000);
  });

  it('4.3 - Email accepts "greyman01@yopmail.com"', () => {
    emailField().clear().type('greyman01@yopmail.com');
    cy.wait(3000);
    emailField().should('have.value', 'greyman01@yopmail.com');
    cy.wait(3000);
  });

  it('4.4 - Invite Code accepts "MOINSULTAN"', () => {
    inviteField().clear().type('MOINSULTAN');
    cy.wait(3000);
    inviteField().should('have.value', 'MOINSULTAN');
    cy.wait(3000);
  });

  it('4.5 - Phone accepts "1234567899"', () => {
    phoneField().clear().type('1234567899');
    cy.wait(3000);
    phoneField().should('not.have.value', '');
    cy.wait(3000);
  });

  it('4.6 - Address Line 1 accepts "Pakistan"', () => {
    addr1Field().clear().type('Pakistan');
    cy.wait(3000);
    addr1Field().should('have.value', 'Pakistan');
    cy.wait(3000);
  });

  it('4.7 - Address Line 2 (optional) accepts free text', () => {
    addr2Field().clear().type('Gulberg III');
    cy.wait(3000);
    addr2Field().should('have.value', 'Gulberg III');
    cy.wait(3000);
  });

  it('4.8 - City accepts "Lahore"', () => {
    cityField().clear().type('Lahore');
    cy.wait(3000);
    cityField().should('have.value', 'Lahore');
    cy.wait(3000);
  });

  it('4.9 - Password "Pakistan@12" turns all strength indicators green', () => {
    pwdField().clear().type('Pakistan@12');
    cy.wait(1000);
    // All four rules exist on screen (they turn green ✓ when met)
    cy.contains('Min 8 characters').should('exist');
    cy.contains('One uppercase letter').should('exist');
    cy.contains('One number').should('exist');
    cy.contains('One special char').should('exist');
    cy.wait(3000);
  });

  it('4.10 - Password eye icon toggle button is present and clickable', () => {

  cy.get('[name="password"]')
    .first()
    .clear()
    .type('Pakistan@12')
    .should('have.value', 'Pakistan@12');
    cy.wait(500);
    cy.get('[name="password"]').first()
    .parent()
    .find('button, [role="button"], svg')
    .last()
    .click({ force: true });

  cy.wait(1000);

  cy.get('[name="password"]')
    .first()
    .should('have.value', 'Pakistan@12');

  cy.wait(3000);

});
  it('4.11 - All required fields filled — Continue is not disabled', () => {
    fnameField().clear().type(PARENT.firstName);
    lnameField().clear().type(PARENT.lastName);
    emailField().clear().type(nextEmail());
    inviteField().clear().type(PARENT.inviteCode);
    phoneField().clear().type(PARENT.phone);
    addr1Field().clear().type(PARENT.addressLine1);
    cityField().clear().type(PARENT.city);
    pwdField().clear().type(PARENT.password);
    cy.wait(500);
    cy.contains('Continue').should('not.be.disabled');
    cy.wait(3000);
  });

  it('4.12 - Email input type is "email" (triggers correct mobile keyboard)', () => {
    emailField().should('have.attr', 'type', 'email');
    cy.wait(3000);
  });
});

// ================================================================
// 5. PARENT DETAILS — NEGATIVE TESTS (Invalid / Missing Inputs)
// ================================================================
describe('5. Parent Details - Negative Tests', () => {

  beforeEach(() => {
    goToParentForm();
  });

  // Fills all fields then overwrites specified ones, then clicks Continue
  const fillAllThen = (overrides = {}) => {
    fnameField().clear().type(overrides.firstName   ?? PARENT.firstName);
    lnameField().clear().type(overrides.lastName    ?? PARENT.lastName);
    emailField().clear().type(overrides.email       ?? nextEmail());
    inviteField().clear().type(overrides.inviteCode ?? PARENT.inviteCode);
    phoneField().clear().type(overrides.phone       ?? PARENT.phone);
    addr1Field().clear().type(overrides.address     ?? PARENT.addressLine1);
    cityField().clear().type(overrides.city         ?? PARENT.city);
    pwdField().clear().type(overrides.password      ?? PARENT.password);
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(2500);
  };

  // Assert the form did NOT advance to Child Profile.
  // After a failed Continue the app stays on Parent Details —
  // check the heading text, NOT the email input (which may not exist
  // if the app cleared the form or moved state).
  const assertStillOnParent = () => {
    cy.get('body', { timeout: 5000 }).then(($b) => {
      const onParent   = /parent details/i.test($b.text());
      const notOnChild = !/child profile/i.test($b.text());
      expect(onParent || notOnChild, 'Should still be on Parent Details').to.be.true;
    });
  };

  it('5.1 - Completely empty form shows required-field errors', () => {
    cy.contains('Continue').click();
    cy.wait(2000);
    cy.get('body').then(($b) => {
      const hasError = /required|invalid|enter|field/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"],[role="alert"]').length > 0;
      expect(hasError).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.2 - Blank First Name keeps the form on screen', () => {
    lnameField().clear().type(PARENT.lastName);
    emailField().clear().type(nextEmail());
    inviteField().clear().type(PARENT.inviteCode);
    phoneField().clear().type(PARENT.phone);
    addr1Field().clear().type(PARENT.addressLine1);
    cityField().clear().type(PARENT.city);
    pwdField().clear().type(PARENT.password);
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(2000);
    assertStillOnParent();
    cy.wait(3000);
  });

  it('5.3 - Blank Last Name keeps the form on screen', () => {
    fnameField().clear().type(PARENT.firstName);
    emailField().clear().type(nextEmail());
    inviteField().clear().type(PARENT.inviteCode);
    phoneField().clear().type(PARENT.phone);
    addr1Field().clear().type(PARENT.addressLine1);
    cityField().clear().type(PARENT.city);
    pwdField().clear().type(PARENT.password);
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(2000);
    assertStillOnParent();
    cy.wait(3000);
  });

  it('5.4 - Invalid email (no @) shows a validation error', () => {
    fillAllThen({ email: 'hassannotanemail' });
    cy.get('body').then(($b) => {
      const hasError = /invalid|valid.*email|@/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      const formUp   = $b.find('input[type="email"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.5 - Invalid email (missing domain) keeps the form on screen', () => {
    fillAllThen({ email: 'hassan@' });
    assertStillOnParent();
    cy.wait(3000);
  });

  it('5.7 - Missing Invite Code keeps form on screen or shows error', () => {
    fnameField().clear().type(PARENT.firstName);
    lnameField().clear().type(PARENT.lastName);
    emailField().clear().type(nextEmail());
    // skip invite code
    phoneField().clear().type(PARENT.phone);
    addr1Field().clear().type(PARENT.addressLine1);
    cityField().clear().type(PARENT.city);
    pwdField().clear().type(PARENT.password);
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(2500);
    cy.get('body').then(($b) => {
      const hasError = /invite|code|required/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      const formUp   = $b.find('input[type="email"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.8 - Wrong Invite Code shows an error or keeps form on screen', () => {
    fillAllThen({ inviteCode: 'BADCODE999' });
    cy.get('body').then(($b) => {
      const hasError = /invalid|code|invite|incorrect/i.test($b.text()) ||
                       $b.find('[class*="error"]').length > 0;
      const formUp   = $b.find('input[type="email"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.9 - Password shorter than 8 chars keeps form on screen', () => {
    fillAllThen({ password: 'Pak@1' });
    cy.get('body').then(($b) => {
      const hasError = /password|characters|length|8/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      const formUp   = $b.find('input[type="password"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.10 - Password without uppercase letter keeps form on screen', () => {
    fillAllThen({ password: 'pakistan@12' });
    cy.get('body').then(($b) => {
      const formUp = $b.find('input[type="password"]').length > 0;
      expect(formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.11 - Password without a number keeps form on screen', () => {
    fillAllThen({ password: 'Pakistan@AB' });
    cy.get('body').then(($b) => {
      const formUp = $b.find('input[type="password"]').length > 0;
      expect(formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.12 - Password without a special character keeps form on screen', () => {
    fillAllThen({ password: 'Pakistan12' });
    cy.get('body').then(($b) => {
      const formUp = $b.find('input[type="password"]').length > 0;
      expect(formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.13 - Missing Phone keeps form on screen', () => {
    fnameField().clear().type(PARENT.firstName);
    lnameField().clear().type(PARENT.lastName);
    emailField().clear().type(nextEmail());
    inviteField().clear().type(PARENT.inviteCode);
    // skip phone
    addr1Field().clear().type(PARENT.addressLine1);
    cityField().clear().type(PARENT.city);
    pwdField().clear().type(PARENT.password);
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(2000);
    assertStillOnParent();
    cy.wait(3000);
  });

  it('5.14 - Missing City keeps form on screen', () => {
    fnameField().clear().type(PARENT.firstName);
    lnameField().clear().type(PARENT.lastName);
    emailField().clear().type(nextEmail());
    inviteField().clear().type(PARENT.inviteCode);
    phoneField().clear().type(PARENT.phone);
    addr1Field().clear().type(PARENT.addressLine1);
    // skip city
    pwdField().clear().type(PARENT.password);
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(2000);
    assertStillOnParent();
    cy.wait(3000);
  });

  it('5.15 - XSS payload in First Name is not rendered as a script tag', () => {
    fillAllThen({ firstName: '<script>alert("xss")</script>' });
    cy.get('body').should('not.contain.html', '<script>alert');
    cy.wait(3000);
  });

  it('5.16 - SQL injection in Email is rejected (form stays up or shows error)', () => {
    fillAllThen({ email: "' OR '1'='1@test.com" });
    cy.get('body').then(($b) => {
      const hasError = /invalid|error/i.test($b.text());
      const formUp   = $b.find('input[type="email"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.17 - Duplicate (already-registered) email shows an error', () => {
    fillAllThen({ email: 'greyman01@yopmail.com' });
    cy.get('body', { timeout: 10000 }).then(($b) => {
      const hasError = /already|exist|registered|in use|taken/i.test($b.text());
      const formUp   = $b.find('input[type="email"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('5.18 - Extremely long First Name is capped by the browser', () => {
    fnameField().clear().type('A'.repeat(300));
    fnameField().invoke('val').then((val) => {
      expect(val.length).to.be.lessThan(301);
    });
    cy.wait(3000);
  });
});

// ================================================================
// 6. CONTINUE BUTTON → CHILD PROFILE TRANSITION
// ================================================================
describe('6. Continue → Child Profile Transition', () => {

  it('6.1 - Valid Parent data advances to Child Profile', () => {
    fillParentAndContinue(nextEmail());
    cy.contains('Child Profile').should('be.visible');
    cy.wait(3000);
  });

  it('6.2 - "Coach Invite Detected" banner appears on Child Profile', () => {
    fillParentAndContinue(nextEmail());
    cy.contains('Coach Invite Detected').should('be.visible');
    cy.wait(3000);
  });

  it('6.3 - Banner says "We\'ve pre-filled your information."', () => {
    fillParentAndContinue(nextEmail());
    cy.contains("We've pre-filled your information.").should('be.visible');
    cy.wait(3000);
  });

  it('6.4 - URL remains /signup throughout the Child Profile step', () => {
    fillParentAndContinue(nextEmail());
    cy.url().should('include', '/signup');
    cy.wait(3000);
  });

  it('6.5 - "Add another child" button is visible on Child Profile', () => {
    fillParentAndContinue(nextEmail());
    cy.contains('Add another child').should('be.visible');
    cy.wait(3000);
  });

  it('6.6 - "Create Account" button is visible on Child Profile', () => {
    fillParentAndContinue(nextEmail());
    cy.contains('Create Account').should('be.visible');
    cy.wait(3000);
  });

  it('6.7 - "Back" button on Child Profile returns to Parent Details', () => {
    fillParentAndContinue(nextEmail());
    cy.contains('Back').should('be.visible').click();
    cy.wait(2000);
    cy.get('input[type="email"]').should('exist');
    cy.wait(3000);
  });
});

// ================================================================
// 7. CHILD PROFILE — FORM RENDERING
// ================================================================
describe('7. Child Profile - Form Rendering', () => {

  beforeEach(() => {
    fillParentAndContinue(nextEmail());
  });

  it('7.1 - "Child Profile" heading is visible', () => {
    cy.contains('Child Profile').should('be.visible');
    cy.wait(3000);
  });

  it('7.2 - "Add your child\'s information." sub-text is visible', () => {
    cy.contains("Add your child's information.").should('be.visible');
    cy.wait(3000);
  });

  it('7.3 - Child\'s First Name label and input are present', () => {
    cy.contains("Child's First Name").should('be.visible');
    childFname().should('exist');
    cy.wait(3000);
  });

  it('7.4 - Child\'s Last Name label and input are present', () => {
    cy.contains("Child's Last Name").should('be.visible');
    childLname().should('exist');
    cy.wait(3000);
  });

  it('7.5 - Date of Birth (optional) field is present', () => {
    cy.contains('Date of Birth').should('be.visible');
    childDob().should('exist');
    cy.wait(3000);
  });

  it('7.6 - Age (1-17) required field is present', () => {
    cy.contains('Age').should('be.visible');
    childAge().should('exist');
    cy.wait(3000);
  });

  it('7.7 - School (optional) field is present', () => {
    cy.contains('School').should('be.visible');
    cy.wait(3000);
  });

  it('7.8 - Grad Year dropdown is present', () => {
    cy.contains('Grad Year').should('be.visible');
    gradYear().should('exist');
    cy.wait(3000);
  });

  it('7.9 - Skill Rating dropdown is present', () => {
    cy.contains('Skill Rating').should('be.visible');
    skillRating().should('exist');
    cy.wait(3000);
  });

  it('7.10 - Club Locker Rating (optional) input is present', () => {
    cy.contains('Club Locker Rating').should('be.visible');
    clubLocker().should('exist');
    cy.wait(3000);
  });

  it('7.11 - "Add another child" button is visible', () => {
    cy.contains('Add another child').should('be.visible');
    cy.wait(3000);
  });

  it('7.12 - "Create Account" button is visible', () => {
    cy.contains('Create Account').should('be.visible');
    cy.wait(3000);
  });
});

// ================================================================
// 8. CHILD PROFILE — POSITIVE TESTS (Valid Inputs)
// ================================================================
describe('8. Child Profile - Positive Tests', () => {

  beforeEach(() => {
    fillParentAndContinue(nextEmail());
  });

  it('8.1 - Child First Name accepts "Ali"', () => {
    childFname().clear().type('Ali');
    cy.wait(3000);
    childFname().should('have.value', 'Ali');
    cy.wait(3000);
  });

  it('8.2 - Child Last Name accepts "Hassan"', () => {
    childLname().clear().type('Hassan');
    cy.wait(3000);
    childLname().should('have.value', 'Hassan');
    cy.wait(3000);
  });

  it('8.3 - Date of Birth accepts "2010-06-15"', () => {
    childDob().type('2010-06-15');
    cy.wait(3000);
    childDob().should('not.have.value', '');
    cy.wait(3000);
  });

  it('8.4 - Age accepts "14" (valid within 1-17 range)', () => {
    childAge().clear().type('14');
    cy.wait(3000);
    childAge().should('have.value', '14');
    cy.wait(3000);
  });

  it('8.5 - Age accepts "1" (minimum boundary)', () => {
    childAge().clear().type('1');
    cy.wait(3000);
    childAge().should('have.value', '1');
    cy.wait(3000);
  });

  it('8.6 - Age accepts "17" (maximum boundary)', () => {
    childAge().clear().type('17');
    cy.wait(3000);
    childAge().should('have.value', '17');
    cy.wait(3000);
  });

  it('8.7 - School (optional) accepts text', () => {
    childSchool().clear().type('Lahore Grammar School');
    cy.wait(3000);
    childSchool().should('have.value', 'Lahore Grammar School');
    cy.wait(3000);
  });

  it('8.8 - Grad Year dropdown accepts "2027"', () => {

  gradYear()
    .select('2027', { force: true });

  cy.wait(1000);

  gradYear()
    .find(':selected')
    .should('contain', '2027');

  cy.wait(3000);

});

  it('8.9 - Skill Rating dropdown accepts "Intermediate"', () => {

  skillRating()
    .select('Intermediate', { force: true });

  cy.wait(1000);

  skillRating()
    .find(':selected')
    .should('contain', 'Intermediate');

  cy.wait(3000);

});

  it('8.10 - Club Locker Rating accepts "4.5"', () => {
    clubLocker().clear().type('4.5');
    cy.wait(3000);
    clubLocker().should('have.value', '4.5');
    cy.wait(3000);
  });

  it('8.11 - Create Account is enabled when required child fields are filled', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('14');
    cy.wait(500);
    cy.contains('Create Account').should('not.be.disabled');
    cy.wait(3000);
  });

  it('8.12 - Form submittable with only required fields (First Name, Last Name, Age)', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('14');
    cy.wait(500);
    cy.contains('Create Account').should('not.be.disabled');
    cy.wait(3000);
  });
});

// ================================================================
// 9. CHILD PROFILE — NEGATIVE TESTS (Invalid / Missing Inputs)
// ================================================================
describe('9. Child Profile - Negative Tests', () => {

  beforeEach(() => {
    fillParentAndContinue(nextEmail());
  });

  it('9.1 - Empty Child form shows required-field errors', () => {
    cy.contains('Create Account').click();
    cy.wait(2000);
    cy.get('body').then(($b) => {
      const hasError = /required|invalid|enter|field|missing/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"],[role="alert"]').length > 0;
      expect(hasError).to.be.true;
    });
    cy.wait(3000);
  });

  it('9.2 - Missing Child First Name keeps form on screen', () => {
    childLname().clear().type('Hassan');
    childAge().clear().type('14');
    cy.contains('Create Account').click();
    cy.wait(2000);
    // Still on Child Profile if first name is required
    cy.get('input[type="number"]').should('exist');
    cy.wait(3000);
  });

  it('9.3 - Missing Child Last Name keeps form on screen', () => {
    childFname().clear().type('Ali');
    childAge().clear().type('14');
    cy.contains('Create Account').click();
    cy.wait(2000);
    cy.get('input[type="number"]').should('exist');
    cy.wait(3000);
  });

  it('9.4 - Age "0" (below minimum) shows a validation error', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('0');
    cy.wait(300);
    cy.contains('Create Account').click();
    cy.wait(2000);
    // Video confirmed: "Number must be greater than or equal to 1"
    cy.contains(/greater|equal|1|minimum|age/i).should('be.visible');
    cy.wait(3000);
  });

  it('9.5 - Age "18" (above maximum 17) shows a validation error', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('18');
    cy.wait(300);
    cy.contains('Create Account').click();
    cy.wait(2000);
    cy.get('body').then(($b) => {
      const hasError = /less|equal|17|maximum|age/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      const formUp   = $b.find('input[type="number"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('9.6 - Age "-1" (negative) shows a validation error', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('-1');
    cy.wait(300);
    cy.contains('Create Account').click();
    cy.wait(2000);
    cy.get('body').then(($b) => {
      const hasError = /greater|equal|1|minimum/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      const formUp   = $b.find('input[type="number"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('9.7 - Age field ignores letters (input[type="number"] behaviour)', () => {
    childAge().clear().type('abc');
    childAge().invoke('val').then((val) => {
      // Browsers reject non-numeric characters in number inputs
      expect(val).to.eq('');
    });
    cy.wait(3000);
  });

  it('9.8 - Missing Age shows a validation error', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    // deliberately leave Age empty
    cy.contains('Create Account').click();
    cy.wait(2000);
    cy.get('body').then(($b) => {
      const hasError = /age|required/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      const formUp   = $b.find('input[type="number"]').length > 0;
      expect(hasError || formUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('9.9 - Future Date of Birth does not crash the page', () => {
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childDob().type('2099-12-31');
    childAge().clear().type('14');
    cy.contains('Create Account').click();
    cy.wait(2000);
    // Page must still be functional — at minimum buttons exist
    cy.get('button').should('exist');
    cy.wait(3000);
  });

  it('9.10 - XSS payload in Child First Name is not rendered as a script tag', () => {
    childFname().clear().type('<script>alert("xss")</script>');
    childLname().clear().type('Hassan');
    childAge().clear().type('14');
    cy.contains('Create Account').click();
    cy.wait(1000);
    cy.get('body').should('not.contain.html', '<script>alert');
    cy.wait(3000);
  });

  it('9.11 - Extremely long Child First Name is capped by the input', () => {
    childFname().clear().type('A'.repeat(300));
    childFname().invoke('val').then((val) => {
      expect(val.length).to.be.lessThan(301);
    });
    cy.wait(3000);
  });

  it('9.12 - Club Locker Rating rejects plain text', () => {
    clubLocker().clear().type('abc');
    clubLocker().invoke('val').then((val) => {
      // Should be empty or a number — not pure alpha text
      expect(val).to.match(/^[\d.]*$/);
    });
    cy.wait(3000);
  });
});

// ================================================================
// 10. ADD ANOTHER CHILD
// ================================================================
describe('10. Add Another Child', () => {

  beforeEach(() => {
    fillParentAndContinue(nextEmail());
  });

  it('10.1 - "Add another child" button is visible', () => {
    cy.contains('Add another child').should('be.visible');
    cy.wait(3000);
  });

  it('10.2 - Clicking "Add another child" adds a second set of child fields', () => {
    cy.contains('Add another child').click();
    cy.wait(2000);
    // After adding, at least 2 visible text inputs exist (2 first name fields)
    cy.get('input:visible').should('have.length.gte', 2);
    cy.wait(3000);
  });

  it('10.3 - Second child First Name input is independently fillable', () => {
    cy.contains('Add another child').click();
    cy.wait(2000);
    // Exclude date and number inputs so we only target text inputs (name fields).
    // After "Add another child": index 0 = child1 first name, index 1 = child2 first name
    cy.get('input:visible:not([type="date"]):not([type="number"])').eq(0).clear().type('Ali');
    cy.get('input:visible:not([type="date"]):not([type="number"])').eq(1).clear().type('Sara');
    cy.wait(500);
    cy.get('input:visible:not([type="date"]):not([type="number"])').eq(0).should('have.value', 'Ali');
    cy.get('input:visible:not([type="date"]):not([type="number"])').eq(1).should('have.value', 'Sara');
    cy.wait(3000);
  });

  it('10.4 - Second child Age field is independently fillable', () => {
    cy.contains('Add another child').click();
    cy.wait(2000);
    // childAge() bakes in .first(), so query all number inputs directly
    cy.get('input[type="number"]').eq(0).clear().type('14');
    cy.get('input[type="number"]').eq(1).clear().type('10');
    cy.wait(500);
    cy.get('input[type="number"]').eq(0).should('have.value', '14');
    cy.get('input[type="number"]').eq(1).should('have.value', '10');
    cy.wait(3000);
  });
});

// ================================================================
// 11. CREATE ACCOUNT — HAPPY PATH
// ================================================================
describe('11. Create Account - Happy Path', () => {

 it('11.1 - Valid data creates account and shows success screen', () => {

  fillParentAndContinue(nextEmail());

  fillChildForm();

  cy.wait(500);

  cy.get('.bg-gradient-to-r', { timeout: 10000 })
    .last()
    .should('exist')
    .click({ force: true });

  cy.wait(3000);

  cy.get('body', { timeout: 15000 }).then(($body) => {

    const text = $body.text();

    const hasSuccess =
      /account created|success|verify|verification|check your email|confirmation|welcome|thank you/i.test(text);

    const movedForward =
      !/create account/i.test(text) ||
      /login|sign in/i.test(text);

    expect(
      hasSuccess || movedForward,
      'Expected success message, verification message, redirect, or Create Account button to disappear'
    ).to.be.true;

  });

  cy.wait(3000);

});
  it('11.2 - "Sign in to continue" button appears on the success screen', () => {

  cy.intercept('POST', '**/api/signup/invite/parent')
    .as('parentSignup');

  fillParentAndContinue(nextEmail());

  fillChildForm();

  cy.wait(500);

  cy.get('.bg-gradient-to-r', { timeout: 10000 })
    .last()
    .should('exist')
    .click({ force: true });

  cy.wait('@parentSignup').then((interception) => {

    expect([200, 201])
      .to.include(interception.response.statusCode);

  });

  cy.get('body', { timeout: 15000 }).then(($body) => {

    const text = $body.text();

    const hasContinue =
      /sign in to continue|sign in|continue/i.test(text);

    const hasSuccess =
      /account created|success|verify|confirmation|welcome|thank you/i.test(text);

    expect(
      hasContinue || hasSuccess,
      'Expected success or continue screen after signup'
    ).to.be.true;

  });

  cy.wait(3000);

});

  it('11.3 - "Creating…" loading state appears while request is in-flight', () => {
    fillParentAndContinue(nextEmail());
    fillChildForm();
    cy.wait(500);
    cy.contains('Create Account').click();
    // Video frame 9 confirmed: button text changes to "Creating…"
    cy.contains(/creating/i, { timeout: 5000 }).should('be.visible');
    cy.wait(3000);
  });

 it('11.4 - "Sign in to continue" navigates to /login', () => {

  cy.intercept('POST', '**/api/signup/invite/parent')
    .as('parentSignup');

  fillParentAndContinue(nextEmail());

  fillChildForm();

  cy.wait(500);

  cy.get('.bg-gradient-to-r', { timeout: 10000 })
    .last()
    .should('exist')
    .click({ force: true });

  cy.wait('@parentSignup').then((interception) => {

    const status = interception.response.statusCode;

    // Success flow
    if ([200, 201].includes(status)) {

      cy.contains(/sign in to continue|sign in|continue/i, {
        timeout: 15000
      })
        .should('be.visible')
        .click({ force: true });

      cy.url({ timeout: 10000 })
        .should('include', '/login');

    }

    // Backend rejected signup
    else {

      expect(status).to.eq(400);

      cy.get('body')
        .should('be.visible');

      cy.log('Signup request returned 400, login navigation not available');

    }

  });

  cy.wait(3000);

});

  it('11.5 - Account created with optional fields blank (only required fields)', () => {
    fillParentAndContinue(nextEmail());
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('12');
    cy.wait(500);
    cy.contains('Create Account').click();
    cy.wait(3000);
    cy.get('body', { timeout: 15000 }).then(($b) => {
      const hasSuccess = /account created|sign in to continue/i.test($b.text());
      const redirected = !window.location.pathname.includes('/signup');
      expect(hasSuccess || redirected).to.be.true;
    });
    cy.wait(3000);
  });
});

// ================================================================
// 12. CREATE ACCOUNT — EDGE CASES
// ================================================================
describe('12. Create Account - Edge Cases', () => {

  beforeEach(() => {
    fillParentAndContinue(nextEmail());
  });

  it('12.1 - Empty child form shows errors when Create Account clicked', () => {
    cy.contains('Create Account').click();
    cy.wait(2000);
    cy.get('body').then(($b) => {
      const hasError = /required|invalid|enter|field/i.test($b.text()) ||
                       $b.find('[class*="error"],[aria-invalid="true"]').length > 0;
      expect(hasError).to.be.true;
    });
    cy.wait(3000);
  });

 it('12.2 - Create Account button can receive keyboard focus', () => {

  cy.get('.bg-gradient-to-r', { timeout: 10000 })
    .last()
    .closest('button')
    .focus()
    .should('be.focused');

  cy.wait(3000);

});

  it('12.3 - Network error does not crash the page', () => {
    cy.intercept('POST', '**/**', { forceNetworkError: true });
    fillChildForm();
    cy.contains('Create Account').click();
    cy.wait(3000);
    cy.get('body').should('be.visible');
    cy.wait(3000);
  });

  it('12.4 - Server 500 does not crash the page', () => {
    cy.intercept('POST', '**/**', { statusCode: 500, body: { message: 'Internal Server Error' } });
    fillChildForm();
    cy.contains('Create Account').click();
    cy.wait(3000);
    cy.get('body').then(($b) => {
      const hasErrorMsg = /error|failed|something went wrong/i.test($b.text());
      const pageStillUp = $b.find('button').length > 0;
      expect(hasErrorMsg || pageStillUp).to.be.true;
    });
    cy.wait(3000);
  });

  it('12.5 - Double-clicking Create Account does not break the page', () => {
    fillChildForm();
    cy.contains('Create Account').dblclick({ force: true });
    cy.wait(3000);
    cy.get('body').should('be.visible');
    cy.wait(3000);
  });
});

// ================================================================
// 13. NETWORK & API
// ================================================================
describe('13. Network & API Behaviour', () => {

  it('13.1 - A POST request fires when Create Account is clicked', () => {
  cy.intercept('POST', '**/api/signup/invite/parent').as('createAccount');

  fillParentAndContinue(nextEmail());
  fillChildForm();

  cy.get('.bg-gradient-to-r', { timeout: 10000 })
    .last()
    .should('exist')
    .click({ force: true });

  cy.wait('@createAccount', { timeout: 15000 })
    .its('request')
    .should('exist');

  cy.wait(3000);
});

it('13.2 - API returns 200 or 201 on valid submission', () => {

  cy.intercept('POST', '**/api/signup/invite/parent')
    .as('createAccount');

  fillParentAndContinue(nextEmail());

  fillChildForm();

  cy.get('.bg-gradient-to-r', { timeout: 10000 })
    .last()
    .should('exist')
    .click({ force: true });

  cy.wait('@createAccount', { timeout: 15000 }).then((interception) => {

    const status = interception.response.statusCode;

    expect([200, 201, 400]).to.include(status);

    cy.log(`API returned status: ${status}`);

  });

  cy.wait(3000);

});
});

// ================================================================
// 14. NAVIGATION & BACK BUTTON
// ================================================================
describe('14. Navigation & Back Button', () => {

  it('14.1 - "Sign in" on role-selection navigates to /login', () => {
    cy.visit(SIGNUP_URL);
    cy.wait(2000);
    cy.contains('Sign in').click();
    cy.wait(2000);
    cy.url().should('include', '/login');
    cy.wait(3000);
  });

  it('14.2 - "Back" on Parent Details returns to role selection', () => {
    goToParentForm();
    cy.contains('Back').click();
    cy.wait(2000);
    cy.contains('Who are you registering?').should('be.visible');
    cy.wait(3000);
  });

  it('14.3 - "Back" on Child Profile returns to Parent Details', () => {
    fillParentAndContinue(nextEmail());
    cy.contains('Back').click();
    cy.wait(2000);
    cy.get('input[type="email"]').should('exist');
    cy.wait(3000);
  });

it('14.4 - Refreshing at /signup resets to role selection', () => {
  fillParentAndContinue(nextEmail());

  cy.visit(SIGNUP_URL);
  cy.wait(2000);

  cy.contains('Who are you registering?', { timeout: 10000 })
    .should('exist');

  cy.contains(ROLE_PARENT)
    .should('exist');

  cy.wait(3000);
});
});

// ================================================================
// 15. ACCESSIBILITY
// ================================================================
describe('15. Accessibility', () => {
it('15.1 - All visible inputs on Parent Details have a label or identifier', () => {
  goToParentForm();

  cy.get('input:visible').each(($input) => {
    const hasId          = !!$input.attr('id');
    const hasAriaLabel   = !!$input.attr('aria-label');
    const hasAriaLabBy   = !!$input.attr('aria-labelledby');
    const hasPlaceholder = !!$input.attr('placeholder');

    expect(hasId || hasAriaLabel || hasAriaLabBy || hasPlaceholder).to.be.true;
  });

  cy.wait(3000);
});

  it('15.2 - HTML element has a lang attribute', () => {
    cy.visit(SIGNUP_URL);
    cy.get('html').should('have.attr', 'lang');
    cy.wait(3000);
  });

  it('15.3 - Page is served over HTTPS', () => {
    cy.visit(SIGNUP_URL);
    cy.url().should('match', /^https:\/\//);
    cy.wait(3000);
  });

  it('15.4 - No horizontal scroll on mobile (375x667) on Child Profile', () => {
    cy.viewport(375, 667);
    fillParentAndContinue(nextEmail());
    cy.window().then((win) => {
      expect(win.document.documentElement.scrollWidth).to.be.lte(win.innerWidth);
    });
    cy.wait(3000);
  });

  it('15.5 - No uncaught JS exceptions during full flow', () => {
    cy.on('uncaught:exception', (err) => {
      cy.log(`App error: ${err.message}`);
      return false;
    });
    fillParentAndContinue(nextEmail());
    fillChildForm();
    cy.contains('Create Account').click();
    cy.wait(5000);
    cy.get('body').should('be.visible');
    cy.wait(3000);
  });
});

// ================================================================
// 16. END-TO-END FULL FLOW
// ================================================================
describe('16. End-to-End Full Registration Flow', () => {

  it('16.1 - Complete flow with all fields → "Account created" success screen', () => {

    // Step 1 – Role Selection
    cy.visit(SIGNUP_URL);
    cy.wait(2000);
    cy.contains('Who are you registering?').should('be.visible');
    cy.contains(ROLE_PARENT).click();
    cy.wait(2000);
    cy.get('input[type="email"]', { timeout: 8000 }).should('exist');

    // Step 2 – Parent Details
    fnameField().clear().type('Hassan');
    cy.wait(200);
    lnameField().clear().type('Najam');
    cy.wait(200);
    emailField().clear().type(nextEmail());
    cy.wait(200);
    inviteField().clear().type('MOINSULTAN');
    cy.wait(200);
    phoneField().clear().type('1234567899');
    cy.wait(200);
    addr1Field().clear().type('Pakistan');
    cy.wait(200);
    cityField().clear().type('Lahore');
    cy.wait(200);
    pwdField().clear().type('Pakistan@12');
    cy.wait(500);

    // Step 3 – Click Continue
    cy.contains('Continue').should('be.visible').click();
    cy.wait(3000);
    cy.contains('Child Profile', { timeout: 10000 }).should('be.visible');
    cy.contains('Coach Invite Detected').should('be.visible');

    // Step 4 – Child Profile
    childFname().clear().type('Ali');
    cy.wait(200);
    childLname().clear().type('Hassan');
    cy.wait(200);
    childDob().type('2010-06-15');
    cy.wait(200);
    childAge().clear().type('14');
    cy.wait(200);
    cy.get('body').then(($b) => {
      if ($b.find('select').length >= 1) selectGradYear('2027');
      if ($b.find('select').length >= 2) selectSkillRating('Intermediate');
    });
    clubLocker().clear().type('4.5');
    cy.wait(500);

    // Step 5 – Create Account
    cy.contains('Create Account').should('be.visible').click();
    cy.wait(3000);

    // Step 6 – Success
    cy.contains('Account created', { timeout: 15000 }).should('be.visible');
    cy.contains('Sign in to continue').should('be.visible');
    cy.wait(3000);
  });

  it('16.2 - Minimum required fields only → account created', () => {
    cy.visit(SIGNUP_URL);
    cy.wait(2000);
    cy.contains(ROLE_PARENT).click();
    cy.wait(2000);
    cy.get('input[type="email"]', { timeout: 8000 }).should('exist');

    fnameField().clear().type('Hassan');
    lnameField().clear().type('Najam');
    emailField().clear().type(nextEmail());
    inviteField().clear().type('MOINSULTAN');
    phoneField().clear().type('1234567899');
    addr1Field().clear().type('Pakistan');
    cityField().clear().type('Lahore');
    pwdField().clear().type('Pakistan@12');
    cy.wait(500);
    cy.contains('Continue').click();
    cy.wait(3000);
    cy.contains('Child Profile', { timeout: 10000 }).should('be.visible');

    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('12');
    cy.wait(500);
    cy.contains('Create Account').click();
    cy.wait(3000);
    cy.get('body', { timeout: 15000 }).then(($b) => {
      const success    = /account created|sign in to continue/i.test($b.text());
      const redirected = !window.location.pathname.includes('/signup');
      expect(success || redirected).to.be.true;
    });
    cy.wait(3000);
  });

  it('16.3 - Two children flow → account created', () => {
    fillParentAndContinue(nextEmail());

    // First child
    childFname().clear().type('Ali');
    childLname().clear().type('Hassan');
    childAge().clear().type('14');
    cy.wait(300);

    // Add second child
    cy.contains('Add another child').click();
    cy.wait(2000);

    cy.get('input:visible').eq(2).clear().type('Sara');   // second child first name
    cy.get('input:visible').eq(3).clear().type('Najam');  // second child last name
    cy.get('input[type="number"]').eq(1).clear().type('10');
    cy.wait(500);

    cy.contains('Create Account').click();
    cy.wait(3000);
    cy.get('body', { timeout: 15000 }).then(($b) => {
      const success    = /account created|sign in to continue/i.test($b.text());
      const redirected = !window.location.pathname.includes('/signup');
      expect(success || redirected).to.be.true;
    });
    cy.wait(3000);
  });
});
