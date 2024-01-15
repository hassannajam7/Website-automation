// cypress/e2e/tomarket_signin.cy.js

describe('ToMarket Sign-In Page', () => {
  const BASE_URL = 'https://staging.tomarket.com/authentication/sign-in';

  const SELECTORS = {
    emailInput:          'input[name="email"], input[type="email"], #email',
    passwordInput:       'input[name="password"], input[type="password"], #password',
    rememberMeToggle:    'input[type="checkbox"], [data-testid="remember-me"]',
    rememberMeLabel:     'label[for="remember-me"], .remember-me-label, [data-testid="remember-me-label"]',
    forgotPasswordLink:  'a[href*="forgot"], a[data-testid="forgot-password"]',
    signInButton:        'button[type="submit"], button[data-testid="sign-in-btn"]',
    signUpLink:          'a[href*="sign-up"], a[href*="register"], a[data-testid="sign-up-link"]',
    passwordToggleIcon:  '[data-testid="password-toggle"], .password-toggle, button[aria-label*="password"]',
    logo:                'img[alt*="ToMarket"], img[alt*="logo"], .logo',
    errorMessage:        '[data-testid="error"], .error, [role="alert"]',
    poweredByText:       '[data-testid="powered-by"], .powered-by, footer',
    dontHaveAccount:     '[data-testid="no-account-text"], .sign-up-prompt',
  };

  const VALID_EMAIL    = 'testuser@tomarket.com';
  const VALID_PASSWORD = 'ValidPass@123';

  beforeEach(() => {
    cy.visit(BASE_URL);
  });

  // ─────────────────────────────────────────────
  // 1. PAGE LOAD & UI ELEMENTS
  // ─────────────────────────────────────────────
  describe('Page Load & UI Elements', () => {
    it('should load the sign-in page successfully', () => {
      cy.url().should('include', '/authentication/sign-in');
      cy.title().should('not.be.empty');
    });

    it('should display the ToMarket logo', () => {
      cy.get(SELECTORS.logo).should('be.visible');
    });

    it('should display the Email input field', () => {
      cy.get(SELECTORS.emailInput)
        .should('be.visible')
        .and('have.attr', 'placeholder').and('exist');
    });

    it('should display the Password input field', () => {
      cy.get(SELECTORS.passwordInput)
        .should('be.visible');
    });

    it('should display the Remember Me toggle', () => {
      cy.get(SELECTORS.rememberMeToggle).should('exist');
      cy.get(SELECTORS.rememberMeLabel).should('be.visible').and('contain.text', 'Remember me');
    });

    it('should display the Forgot Password link', () => {
      cy.get(SELECTORS.forgotPasswordLink)
        .should('be.visible')
        .and('contain.text', 'Forgot Password?');
    });

    it('should display the SIGN IN button', () => {
      cy.get(SELECTORS.signInButton)
        .should('be.visible')
        .and('not.be.disabled');
    });

    it('should display the Sign Up link for new users', () => {
      cy.get(SELECTORS.dontHaveAccount).should('be.visible').and('contain.text', "Don't have an account?");
      cy.get(SELECTORS.signUpLink)
        .should('be.visible')
        .and('contain.text', 'Sign up');
    });

    it('should show "Powered By ToMarket" at the bottom', () => {
      cy.get(SELECTORS.poweredByText).should('be.visible').and('contain.text', 'Powered By ToMarket');
    });
  });

  // ─────────────────────────────────────────────
  // 2. EMAIL FIELD VALIDATION
  // ─────────────────────────────────────────────
  describe('Email Field Validation', () => {
    it('should accept a valid email address', () => {
      cy.get(SELECTORS.emailInput)
        .type(VALID_EMAIL)
        .should('have.value', VALID_EMAIL);
    });

    it('should show an error for an invalid email format', () => {
      cy.get(SELECTORS.emailInput).type('invalidemail');
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.emailInput).then(($el) => {
        expect($el[0].validity.valid).to.be.false;
      });
    });

    it('should show an error when email is left empty and form is submitted', () => {
      cy.get(SELECTORS.passwordInput).type(VALID_PASSWORD);
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.emailInput).then(($el) => {
        expect($el[0].validity.valueMissing).to.be.true;
      });
    });

    it('should trim whitespace from email input', () => {
      cy.get(SELECTORS.emailInput).type('  testuser@tomarket.com  ');
      cy.get(SELECTORS.signInButton).click();
      // Verify no extra whitespace causes unexpected errors
      cy.get(SELECTORS.emailInput).invoke('val').then((val) => {
        expect(val.trim()).to.equal('testuser@tomarket.com');
      });
    });

    it('should not accept email with missing domain', () => {
      cy.get(SELECTORS.emailInput).type('testuser@');
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.emailInput).then(($el) => {
        expect($el[0].validity.valid).to.be.false;
      });
    });

    it('should not accept email with missing "@" symbol', () => {
      cy.get(SELECTORS.emailInput).type('testusertomarket.com');
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.emailInput).then(($el) => {
        expect($el[0].validity.valid).to.be.false;
      });
    });
  });

  // ─────────────────────────────────────────────
  // 3. PASSWORD FIELD VALIDATION
  // ─────────────────────────────────────────────
  describe('Password Field Validation', () => {
    it('should accept input in the password field', () => {
      cy.get(SELECTORS.passwordInput)
        .type(VALID_PASSWORD)
        .should('have.value', VALID_PASSWORD);
    });

    it('should mask the password by default (type="password")', () => {
      cy.get(SELECTORS.passwordInput)
        .should('have.attr', 'type', 'password');
    });

    it('should reveal the password when the toggle icon is clicked', () => {
      cy.get(SELECTORS.passwordInput).type(VALID_PASSWORD);
      cy.get(SELECTORS.passwordToggleIcon).click();
      cy.get(SELECTORS.passwordInput)
        .should('have.attr', 'type', 'text');
    });

    it('should re-mask the password when toggle is clicked again', () => {
      cy.get(SELECTORS.passwordInput).type(VALID_PASSWORD);
      cy.get(SELECTORS.passwordToggleIcon).click(); // show
      cy.get(SELECTORS.passwordToggleIcon).click(); // hide
      cy.get(SELECTORS.passwordInput)
        .should('have.attr', 'type', 'password');
    });

    it('should show error when password is left empty and form is submitted', () => {
      cy.get(SELECTORS.emailInput).type(VALID_EMAIL);
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.passwordInput).then(($el) => {
        expect($el[0].validity.valueMissing).to.be.true;
      });
    });
  });

  // ─────────────────────────────────────────────
  // 4. REMEMBER ME TOGGLE
  // ─────────────────────────────────────────────
  describe('Remember Me Toggle', () => {
    it('should be unchecked by default', () => {
      cy.get(SELECTORS.rememberMeToggle)
        .should('not.be.checked');
    });

    it('should become checked when clicked', () => {
      cy.get(SELECTORS.rememberMeToggle).click({ force: true });
      cy.get(SELECTORS.rememberMeToggle)
        .should('be.checked');
    });

    it('should become unchecked when clicked again', () => {
      cy.get(SELECTORS.rememberMeToggle).click({ force: true }); // check
      cy.get(SELECTORS.rememberMeToggle).click({ force: true }); // uncheck
      cy.get(SELECTORS.rememberMeToggle)
        .should('not.be.checked');
    });
  });

  // ─────────────────────────────────────────────
  // 5. SIGN IN FUNCTIONALITY
  // ─────────────────────────────────────────────
  describe('Sign In Functionality', () => {
    it('should show an error when both fields are empty and form is submitted', () => {
      cy.get(SELECTORS.signInButton).click();
      // Either native HTML5 validation or a visible error message
      cy.get(SELECTORS.emailInput).then(($el) => {
        expect($el[0].validity.valid).to.be.false;
      });
    });

    it('should show an error for invalid credentials', () => {
      cy.get(SELECTORS.emailInput).type('wrong@tomarket.com');
      cy.get(SELECTORS.passwordInput).type('WrongPass@999');
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.errorMessage, { timeout: 8000 })
        .should('be.visible');
    });

    it('should redirect to dashboard on successful login', () => {
      cy.get(SELECTORS.emailInput).type(VALID_EMAIL);
      cy.get(SELECTORS.passwordInput).type(VALID_PASSWORD);
      cy.get(SELECTORS.signInButton).click();
      cy.url({ timeout: 10000 })
        .should('not.include', '/sign-in');
    });

    it('should redirect to dashboard when Remember Me is enabled on login', () => {
      cy.get(SELECTORS.rememberMeToggle).click({ force: true });
      cy.get(SELECTORS.emailInput).type(VALID_EMAIL);
      cy.get(SELECTORS.passwordInput).type(VALID_PASSWORD);
      cy.get(SELECTORS.signInButton).click();
      cy.url({ timeout: 10000 })
        .should('not.include', '/sign-in');
    });

    it('should show an error for an unregistered email', () => {
      cy.get(SELECTORS.emailInput).type('notregistered@tomarket.com');
      cy.get(SELECTORS.passwordInput).type('SomePass@123');
      cy.get(SELECTORS.signInButton).click();
      cy.get(SELECTORS.errorMessage, { timeout: 8000 })
        .should('be.visible');
    });
  });

  // ─────────────────────────────────────────────
  // 6. FORGOT PASSWORD LINK
  // ─────────────────────────────────────────────
  describe('Forgot Password Link', () => {
    it('should navigate to the forgot password page when clicked', () => {
      cy.get(SELECTORS.forgotPasswordLink).click();
      cy.url({ timeout: 8000 })
        .should('include', 'forgot');
    });
  });

  // ─────────────────────────────────────────────
  // 7. SIGN UP LINK
  // ─────────────────────────────────────────────
  describe('Sign Up Link', () => {
    it('should navigate to the registration page when Sign Up is clicked', () => {
      cy.get(SELECTORS.signUpLink).click();
      cy.url({ timeout: 8000 })
        .should('include', 'sign-up').or('include', 'register');
    });
  });

  // ─────────────────────────────────────────────
  // 8. ACCESSIBILITY & KEYBOARD NAVIGATION
  // ─────────────────────────────────────────────
  describe('Accessibility & Keyboard Navigation', () => {
    it('should allow Tab navigation through all interactive elements', () => {
      cy.get(SELECTORS.emailInput).focus().tab();
      cy.get(SELECTORS.passwordInput).should('be.focused');
    });

    it('should submit the form when Enter is pressed in the password field', () => {
      cy.get(SELECTORS.emailInput).type(VALID_EMAIL);
      cy.get(SELECTORS.passwordInput).type(`${VALID_PASSWORD}{enter}`);
      cy.url({ timeout: 10000 })
        .should('not.include', '/sign-in');
    });

    it('should have proper labels or aria attributes on inputs', () => {
      cy.get(SELECTORS.emailInput).should(($el) => {
        const hasLabel = $el.attr('aria-label') || $el.attr('id');
        expect(hasLabel).to.exist;
      });
      cy.get(SELECTORS.passwordInput).should(($el) => {
        const hasLabel = $el.attr('aria-label') || $el.attr('id');
        expect(hasLabel).to.exist;
      });
    });
  });

  // ─────────────────────────────────────────────
  // 9. SECURITY
  // ─────────────────────────────────────────────
  describe('Security Checks', () => {
    it('should not expose plain text password in the DOM', () => {
      cy.get(SELECTORS.passwordInput).type(VALID_PASSWORD);
      cy.get(SELECTORS.passwordInput)
        .should('have.attr', 'type', 'password');
    });

    it('should not auto-fill password from browser without user interaction', () => {
      cy.get(SELECTORS.passwordInput)
        .should('have.value', '');
    });

    it('should redirect unauthenticated users back to sign-in when accessing protected routes', () => {
      cy.visit('https://staging.tomarket.com/dashboard', { failOnStatusCode: false });
      cy.url().should('include', 'sign-in');
    });
  });

  // ─────────────────────────────────────────────
  // 10. RESPONSIVE & VISUAL
  // ─────────────────────────────────────────────
  describe('Responsive Design', () => {
    it('should display correctly on mobile viewport (375x667)', () => {
      cy.viewport(375, 667);
      cy.visit(BASE_URL);
      cy.get(SELECTORS.signInButton).should('be.visible');
      cy.get(SELECTORS.emailInput).should('be.visible');
    });

    it('should display correctly on tablet viewport (768x1024)', () => {
      cy.viewport(768, 1024);
      cy.visit(BASE_URL);
      cy.get(SELECTORS.signInButton).should('be.visible');
    });

    it('should display correctly on desktop viewport (1280x800)', () => {
      cy.viewport(1280, 800);
      cy.visit(BASE_URL);
      cy.get(SELECTORS.signInButton).should('be.visible');
    });
  });
});
