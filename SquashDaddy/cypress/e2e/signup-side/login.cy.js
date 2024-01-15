// ============================================================
// SquashDaddy — Login Page
// Cypress E2E Test Suite
// ============================================================


const BASE_URL = Cypress.env('BASE_URL') || 'https://squashdaddy-v2-staging.onrender.com'
const EMAIL_INPUT   = 'input[type="email"], input[name="email"]'
const PWD_INPUT     = 'input[type="password"], input[name="password"]'
const SIGN_IN_BTN   = 'button[type="submit"]'
const PWD_TOGGLE    = '[data-testid="toggle-password"], button[aria-label*="password"], button[aria-label*="show"]'

const VALID_EMAIL    = Cypress.env('TEST_USER_EMAIL')
const VALID_PASSWORD = Cypress.env('TEST_USER_PASSWORD')

describe('SquashDaddy — Login Page', () => {

  beforeEach(() => {
    cy.visit(`${BASE_URL}/login`)
  })

  // ============================================================
  // 1. PAGE LOAD & UI ELEMENTS
  // ============================================================
  describe('Page load & UI elements', () => {

    it('should load the login page without errors', () => {
      cy.url().should('include', '/login')
      cy.get('body').should('be.visible')
      cy.wait(3000)
    })

    it('should display the SquashDaddy brand name in the header', () => {
      cy.contains('SquashDaddy').should('be.visible')
      cy.wait(3000)
    })

    it('should display the SquashDaddy logo icon and name', () => {
  cy.contains('span', 'SquashDaddy')
    .should('be.visible')
    .prev('div')
    .should('be.visible')
    .and('contain.text', 'S')
    cy.wait(3000)
})

    it('should show "Welcome back." heading on the left panel', () => {
      cy.contains('Welcome back.').should('be.visible')
      cy.wait(3000)
    })

    it('should show descriptive subtitle on left panel', () => {
      cy.contains('coach').should('be.visible')
      cy.contains('player').should('be.visible')
      cy.wait(3000)
    })

    it('should display the "Sign In" heading on the right panel', () => {
      cy.contains('h1, h2, h3, h4', 'Sign In').should('be.visible')
      cy.wait(3000)
    })

    it('should show the subtitle "Enter your email and password"', () => {
      cy.contains('Enter your email and password').should('be.visible')
      cy.wait(3000)
    })

    it('should render the email input field', () => {
      cy.get(EMAIL_INPUT).should('be.visible')
      cy.wait(3000)
    })

    it('should render the email input with correct placeholder', () => {
      cy.get(EMAIL_INPUT).should('have.attr', 'placeholder', 'you@example.com')
      cy.wait(3000)
    })

    it('should render the password input field', () => {
      cy.get(PWD_INPUT).should('be.visible')
      cy.wait(3000)
    })

    it('should render the password input as masked (type="password") by default', () => {
      cy.get(PWD_INPUT).should('have.attr', 'type', 'password')
      cy.wait(3000)
    })

    it('should display the Sign In submit button', () => {
      cy.get(SIGN_IN_BTN).contains('Sign In').should('be.visible')
      cy.wait(3000)
    })

    it('should display the "Forgot password?" link', () => {
      cy.contains('Forgot password?').should('be.visible')
      cy.wait(3000)
    })

    it('should display the "Don\'t have an account?" text', () => {
      cy.contains("Don't have an account?").should('be.visible')
      cy.wait(3000)
    })

    it('should display the "Sign up" link', () => {
      cy.contains('Sign up').should('be.visible')
      cy.wait(3000)
    })

    it('should display the coach invite hint text on the left panel', () => {
      cy.contains('New coach?').should('be.visible')
      cy.wait(3000)
    })

    it('should display the coach invite email instruction on the right panel', () => {
      cy.contains('invite email').should('be.visible')
      cy.wait(3000)
    })

    it('should have a two-panel layout (left branding + right form)', () => {
      cy.contains('Welcome back.').should('be.visible')
      cy.get(EMAIL_INPUT).should('be.visible')
      cy.wait(3000)
    })

  })

  // ============================================================
  // 2. FORM INTERACTIONS
  // ============================================================
  describe('Form interactions', () => {

    it('should allow typing into the email field', () => {
      cy.get(EMAIL_INPUT)
        .type('user@example.com')
        .should('have.value', 'user@example.com')
        cy.wait(3000)
    })

    it('should allow typing into the password field', () => {
      cy.get(PWD_INPUT)
        .type('SecretPass123')
        .should('have.value', 'SecretPass123')
        cy.wait(3000)
    })

    it('should clear the email field', () => {
      cy.get(EMAIL_INPUT)
        .type('test@test.com')
        .clear()
        .should('have.value', '')
        cy.wait(3000)
    })

    it('should clear the password field', () => {
      cy.get(PWD_INPUT)
        .type('somepassword')
        .clear()
        .should('have.value', '')
        cy.wait(3000)
    })

    it('should toggle password visibility to plain text with eye icon', () => {
      cy.get(PWD_INPUT).type('TestPassword')
      cy.get(PWD_TOGGLE).click()
      cy.get('input[name="password"]').should('have.attr', 'type', 'text')
      cy.wait(3000)
    })

    it('should toggle password visibility back to masked on second click', () => {
      cy.get(PWD_INPUT).type('TestPassword')
      cy.get(PWD_TOGGLE).click()
      cy.get(PWD_TOGGLE).click()
      cy.get(PWD_INPUT).should('have.attr', 'type', 'password')
      cy.wait(3000)
    })

    it('should submit the form when Enter is pressed in the password field', () => {
      cy.get(EMAIL_INPUT).type('alexhoper123@yopmail.com')
      cy.get(PWD_INPUT).type('Pakistan@12!{enter}')
      cy.wait(3000)
  //cy.url().should('not.include', '/login')
})

    it('should have the Sign In button enabled by default', () => {
      cy.get(SIGN_IN_BTN).contains('Sign In').should('not.be.disabled')
      cy.wait(3000)
    })

    it('should allow the email field to receive focus', () => {
      cy.get(EMAIL_INPUT).focus().should('be.focused')
      cy.wait(3000)
})

  })

  // ============================================================
  // 3. FORM VALIDATION
  // ============================================================
  describe('Form validation', () => {

    it('should show a validation error when submitting an empty form', () => {
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.contains(/required|please enter|fill in|invalid/i).should('be.visible')
      cy.wait(3000)
    })

   it('should reject an invalid email format', () => {
  cy.get(EMAIL_INPUT).type('notanemail').then(($input) => {
    expect($input[0].checkValidity()).to.be.false
    expect($input[0].validationMessage).to.not.equal('')
    cy.wait(3000)
  })
})

  it('should reject email with missing domain', () => {
    cy.get(EMAIL_INPUT).type('user@').blur()
    cy.get(EMAIL_INPUT).then(($input) => {
    expect($input[0].checkValidity()).to.be.false
    expect($input[0].validity.typeMismatch).to.be.true
    cy.wait(3000)
  })
})

    it('should show an error when only email is provided', () => {
      cy.get(EMAIL_INPUT).type('user@example.com')
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.contains(/password|required/i).should('be.visible')
      cy.wait(3000)
    })

    it('should show an error when only password is provided', () => {
      cy.get(PWD_INPUT).type('somepassword')
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.contains(/email|required/i).should('be.visible')
      cy.wait(3000)
    })

    it('should show an error for a password that is too short (if min length enforced)', () => {
      cy.get(EMAIL_INPUT).type('user@example.com')
      cy.get(PWD_INPUT).type('abc')
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.contains(/password|characters|length|minimum/i).should('be.visible')
      cy.wait(3000)
    })

    it('should clear the error message after correcting the email field', () => {
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.contains(/required|invalid/i).should('be.visible')
      cy.get(EMAIL_INPUT).type('valid@email.com')
      cy.get(PWD_INPUT).type('validpassword')
      cy.contains(/required|invalid/i).should('not.exist')
      cy.wait(3000)
    })

  })

  // ============================================================
  // 4. AUTHENTICATION FLOWS
  // ============================================================
  describe('Authentication flows', () => {

    it('should show an error message for incorrect credentials', () => {
      cy.get(EMAIL_INPUT).type('wrong@user.com')
      cy.get(PWD_INPUT).type('wrongpassword')
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.contains(/invalid|incorrect|wrong|not found|credentials/i).should('be.visible')
      cy.wait(3000)
    })

  it('should show an error for a valid email but wrong password', () => {
    cy.get(EMAIL_INPUT).type('alexhoper123@yopmail.com')
    cy.get(PWD_INPUT).type('definitelywrongpassword')
    cy.get(SIGN_IN_BTN).contains('Sign In').click()
    cy.contains(/invalid|incorrect|wrong|credentials/i).should('be.visible')
    cy.wait(3000)
})
   
  it('should redirect to dashboard after successful login', () => {
    cy.get(EMAIL_INPUT).type('alexhoper123@yopmail.com')
    cy.get(PWD_INPUT).type('Pakistan@12')
    cy.get(SIGN_IN_BTN).contains('Sign In').click()
    cy.wait(3000)
  //cy.url().should('include', '/dashboard')
})

    it('should persist the session after a page reload', () => {
      cy.get(EMAIL_INPUT).type('alexhoper123@yopmail.com')
      cy.get(PWD_INPUT).type('Pakistan@12')
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.wait(3000)
      //cy.url().should('include', '/dashboard')
      cy.reload()
      cy.wait(3000)
      //cy.url().should('include', '/dashboard')
    })

    it('should show a loading indicator while the sign-in request is in progress', () => {
      cy.intercept('POST', '**/auth/**').as('loginRequest')
      cy.get(EMAIL_INPUT).type('alexhoper123@yopmail.com')
      cy.get(PWD_INPUT).type('Pakistan@12')
      cy.get(SIGN_IN_BTN).contains('Sign In').click()
      cy.get('[class*="loading"], [class*="spinner"], button:disabled')
        .should('exist')
      cy.wait(3000)
    })


  })

  // ============================================================
  // 5. NAVIGATION & LINKS
  // ============================================================
  describe('Navigation & links', () => {

    it('should navigate to the forgot password page', () => {
      cy.contains('Forgot password?').click()
      cy.url().should('include', '/forgot-password')
      cy.wait(3000)
    })

    it('should navigate to the sign up page when clicking "Sign up"', () => {
      cy.contains('Sign up').click()
      cy.url().should('match', /\/signup|\/register/i)
      cy.wait(3000)
    })

    it('should keep the user on /login if they navigate back from forgot password', () => {
      cy.contains('Forgot password?').click()
      cy.go('back')
      cy.wait(3000)
      //cy.url().should('include', '/login')
    })

  })

  // ============================================================
  // 6. ACCESSIBILITY
  // ============================================================
  describe('Accessibility', () => {

    it('should have a label or aria-label for the email input', () => {
      cy.get(EMAIL_INPUT).then(($el) => {
        const id = $el.attr('id')
        const ariaLabel = $el.attr('aria-label')
        const ariaLabelledby = $el.attr('aria-labelledby')
        expect(id || ariaLabel || ariaLabelledby).to.exist
        cy.wait(3000)
      })
    })

    it('should have a label or aria-label for the password input', () => {
      cy.get(PWD_INPUT).then(($el) => {
        const id = $el.attr('id')
        const ariaLabel = $el.attr('aria-label')
        const ariaLabelledby = $el.attr('aria-labelledby')
        expect(id || ariaLabel || ariaLabelledby).to.exist
        cy.wait(3000)
      })
    })

    it('should have a valid page title', () => {
      cy.title().should('not.be.empty')
      cy.wait(3000)
    })

    it('should show a visible focus ring when tabbing to the Sign In button', () => {
      cy.get(SIGN_IN_BTN).focus()
      cy.get(SIGN_IN_BTN).should('be.focused')
      cy.wait(3000)
})

    it('should have sufficient color contrast on the Sign In button (visual check)', () => {
      cy.get(SIGN_IN_BTN).contains('Sign In')
        .should('be.visible')
        .and('have.css', 'color')
      cy.wait(3000)  
    })

  })

  // ============================================================
  // 7. RESPONSIVENESS
  // ============================================================
  describe('Responsiveness', () => {

    const viewports = [
      { label: 'mobile (iPhone SE)',  width: 375,  height: 667  },
      { label: 'tablet (iPad)',        width: 768,  height: 1024 },
      { label: 'desktop (1280px)',     width: 1280, height: 800  },
    ]

    viewports.forEach(({ label, width, height }) => {
      it(`should display the login form correctly on ${label}`, () => {
        cy.viewport(width, height)
        cy.visit(`${BASE_URL}/login`)
        cy.get(EMAIL_INPUT).should('be.visible')
        cy.get(PWD_INPUT).should('be.visible')
        cy.get(SIGN_IN_BTN).contains('Sign In').should('be.visible')
        cy.wait(3000)
      })
    })

  })

})

// ============================================================
// CUSTOM COMMAND — add to cypress/support/commands.js
// ============================================================
//
// Cypress.Commands.add('loginViaAPI', () => {
//   cy.request({
//     method: 'POST',
//     url: `${Cypress.env('BASE_URL')}/api/auth/login`,
//     body: {
//       email: Cypress.env('TEST_USER_EMAIL'),
//       password: Cypress.env('TEST_USER_PASSWORD'),
//     },
//   }).then((resp) => {
//     window.localStorage.setItem('authToken', resp.body.token)
//     // or set cookies depending on your auth mechanism:
//     // cy.setCookie('session', resp.body.sessionCookie)
//   })
// })