describe('Authentication Tests', () => {

  it('should login with valid credentials', () => {
    cy.visit('https://staging.tomarket.com/authentication/sign-in');
  
    cy.get("input[name='userEmail']").type(Cypress.env('ADMIN_EMAIL'));
    cy.get("input[name='password']").type(Cypress.env('ADMIN_PASSWORD'), { log: false });
    cy.get("button[type='submit']").click();
  
    // Verify successful login
    cy.url().should('not.include', '/authentication/sign-in');
    cy.wait(3000);

    // Search customers on Super Admin dashboard
    cy.get("input[placeholder='Search Customers']").type('dev');
    cy.get(".MuiStack-root.css-17d36t2").click();
    cy.wait(3000);
  });

  it('should not login with invalid credentials', () => {
    cy.visit('https://staging.tomarket.com/authentication/sign-in');

    // Enter invalid email and password
    cy.get("input[name='userEmail']").type('wronguser@yopmail.com');
    cy.get("input[name='password']").type('WrongPassword123');
    cy.get("button[type='submit']").click();

    // Verify still on login page
    cy.url().should('include', '/authentication/sign-in');
  });

  it('should send forgot password request', () => {
    cy.visit('https://staging.tomarket.com/authentication/sign-in');
    cy.get('a[href="/forgot-password"]').click();
    cy.get('input[name="userEmail"]').type('testing123@yopmail.com');
    cy.get('button[type="submit"]').click();

    // Verify redirect to verify-otp page
    cy.url().should('include', '/verify-otp');
  });

  it('should navigate to the sign-up page', () => {
    cy.visit('https://staging.tomarket.com/authentication/sign-up');

    // Assert the URL
    cy.url().should('include', '/authentication/sign-up');

    // Assert form visibility
    cy.get('form').should('be.visible');
    cy.contains('Sign Up').should('be.visible');

    // Fill in the sign-up form
    cy.get("input[name='accountName']").type('tester');
    cy.get("input[name='shopifyAppUrl']").type('https://tomarket.com/');
    cy.get("input[name='userName']").type('Tester');
    cy.get('#\\:r6\\:').type('Alaska Hwy, Beaver Creek, YT, Canada').click();
    cy.get("input[name='email']").type('Tester404@yopmail.com');
    cy.get("input[name='password']").type('Pakistan@123');
    cy.get("input[name='confirmPassword']").type('Pakistan@123');
    cy.get("input[type='checkbox']").check();
    cy.get("button[type='submit']").click();
  });

  it('Admin can click on the distributor tab', () => {

  // Login into App

    cy.visit('https://staging.tomarket.com/authentication/sign-in');
    cy.get("input[name='userEmail']").type(Cypress.env('ADMIN_EMAIL'));
    cy.get("input[name='password']").type(Cypress.env('ADMIN_PASSWORD'), { log: false });
    cy.get("button[type='submit']").click();

    // Admin can click on the distributor tab
    cy.get('[href="/distributors"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
    cy.wait(4000);

    // Admin can search Distributor name
    cy.get('input[placeholder="Search..."]').type('');
    cy.wait(3000);

    // Admin can click on the distributor name
    cy.get('.MuiTableBody-root > .MuiTableRow-root > :nth-child(1)').click();
    cy.wait(3500);
    
    // Admin can click on the external orders
    cy.get('.css-crdyb > :nth-child(1) > .MuiButtonBase-root').click();
    cy.wait(4500);

    // Admin can click on the Add state
    cy.contains('button', 'Add State').click();
    cy.wait(3500);
    
    // Admin can select the state 
    cy.get('.MuiTypography-root.MuiTypography-body2.css-1cjouwi').click();
    cy.contains('.MuiTypography-root', 'Texas').click();
    cy.wait(3000);

    // Click on the save button
    cy.get('button[type="submit"]').click();
    cy.wait(3000);

    //Admin can click on the Export Data and file should be downloaded
    cy.contains('button', 'Export Data').click();
    cy.wait(2500);

    // Admin can click on the Add new user
    cy.contains('button', 'Add New User').click();
    cy.wait(2000)
    
    // Admin can add user by entering correct email and password
    // It should duplicate email found if found already exixting user email
    cy.get("input[name='userEmail']").type('Testing102@yopmail.com');
    cy.get("input[name='userName']").type('Tester102');
    cy.get("button[type='submit']").click();
    cy.wait(2500)

   
  })

    it('Admin can Add New User & Select Sales Rep', () => {
      // Login Into App
    cy.visit('https://staging.tomarket.com/authentication/sign-in');
    cy.get("input[name='userEmail']").type(Cypress.env('ADMIN_EMAIL'));
    cy.get("input[name='password']").type(Cypress.env('ADMIN_PASSWORD'), { log: false });
    cy.get("button[type='submit']").click();

    // Admin can click on the distributor tab
    cy.get('[href="/distributors"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
    cy.wait(4000);

    // Admin can search Distributor name
    cy.get('input[placeholder="Search..."]').type('Altamira');
    cy.wait(3000);

    // Admin can click on the distributor name
    cy.get('.MuiTableBody-root > .MuiTableRow-root > :nth-child(1)').click();
    cy.wait(3500);

    // Admin can click on the Add new user
    cy.contains('button', 'Add New User').click();
    cy.wait(2000)

    cy.get("input[name='userEmail']").type('Testing103@yopmail.com');
    cy.get("input[name='userName']").type('TesterHsn2');

    // Open the dropdown
    cy.get('.MuiSelect-select').click();
    cy.wait(1000)

     // Select "Sales Rep" option from dropdown
    cy.get('[data-value="sales-rep"] > .MuiTypography-root').click();
    cy.wait(1000)
    cy.get("button[type='submit']").click();
    cy.wait(1000)

    // Admin can click on the sort by toggle 
    cy.get('.css-1j7glpb > .css-1ccks4o > .css-1f8neik > .MuiButtonBase-root > .material-icons-round').click().click();

  // Wait a moment if UI animation/transition is needed
    cy.wait(3000);

    })
    it.only('Admin can Reset distributor password', () => {
      // Login Into App
    cy.visit('https://staging.tomarket.com/authentication/sign-in');
    cy.get("input[name='userEmail']").type(Cypress.env('ADMIN_EMAIL'));
    cy.get("input[name='password']").type(Cypress.env('ADMIN_PASSWORD'), { log: false });
    cy.get("button[type='submit']").click();

    // Admin can click on the distributor tab
    cy.get('[href="/distributors"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
    cy.wait(4000);

    // Admin can search Distributor name
    cy.get('input[placeholder="Search..."]').type('Colorado Food Demo');
    cy.wait(3000);

    // Admin can click on the distributor name
    cy.get('.MuiTableBody-root > .MuiTableRow-root > :nth-child(1)').click();
    cy.wait(3500)
    
    // Admin can impersonate as Distributor Admin

    cy.get(':nth-child(1) > :nth-child(6) > .css-98w4we > .css-12dubtd > .css-1vozqay > .MuiButtonBase-root')
    .click();
    cy.wait(2000);

    // Distirbutor Dashboard Admin can click on the Sales Card

    cy.get(':nth-child(1) > .MuiPaper-root > .MuiCardContent-root > .MuiTypography-h7').click();
    cy.wait(2000);

    // Distirbutor Dashboard Admin can click on the dashboard backorders card
    cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
    cy.wait(2500);
    cy.get('body > div:nth-child(2) > div:nth-child(3) > div:nth-child(3) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1)').click();
    cy.wait(2000);

    // Distirbutor Dashboard Admin can click on the dashboard Aging accounts card
     cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
     cy.wait(2500);
     cy.get('body > div:nth-child(2) > div:nth-child(3) > div:nth-child(3) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > h5:nth-child(2)').click();
     cy.wait(2500);

      // Distirbutor Dashboard Admin can click on the dashboard Fall of card
       cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
       cy.wait(2500)
       cy.get('div:nth-child(4) div:nth-child(1) div:nth-child(1) h5:nth-child(3)').click();
       cy.wait(2500);

        // Distirbutor Dashboard Admin can click on the dashboard Active Customers card
         cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
         cy.wait(2500);
         cy.get('div:nth-child(5) div:nth-child(1) div:nth-child(1) h5:nth-child(2)').click();
         cy.wait(2500);

         // Distirbutor Dashboard Admin can click on the dashboard Top Sales Rep card
         cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
         cy.wait(2500);
         cy.get('.MuiTypography-root.MuiTypography-h7.css-1bqleuc').click();
         cy.wait(2500);
         
         // Distirbutor Dashboard Admin can click on the Dashboard Top 5 Aging Account Card
         cy.get('.MuiTypography-root.MuiTypography-h7.MuiTypography-gutterBottom.css-hupayu').click();
         cy.wait(2500);

         // Distirbutor Dashboard Admin can click on the Dashboard Top 5 Spikes
         cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
         cy.wait(2500);
         cy.get(':nth-child(4) > .MuiGrid-container > :nth-child(2) > .MuiPaper-root > .MuiCardContent-root').click();
         cy.wait(2500);

          //Distributor Dashboard Admin can select TFDD year to date and data display accordingly
          cy.get('[href="/dashboard"] > li.MuiListItem-root > .MuiListItem-root > .MuiBox-root').click();
          cy.wait(2500);
          cy.get('#root > div.MuiBox-root.css-aim41u > div.MuiBox-root.css-27p57u > div > div > div.MuiInputBase-root.MuiFilledInput-root.MuiInputBase-colorPrimary.MuiInputBase-fullWidth.css-ibzv4l > div > p').click();
          cy.wait(1000);
          cy.get('[data-value="ytd"] > .MuiTypography-root').click();
          cy.wait(2500);

          //Distributor Dashboard Admin can select TFDD All time and data display accordingly
          cy.get('#root > div.MuiBox-root.css-aim41u > div.MuiBox-root.css-27p57u > div > div > div.MuiInputBase-root.MuiFilledInput-root.MuiInputBase-colorPrimary.MuiInputBase-fullWidth.css-ibzv4l > div > p').click();
          cy.wait(1000);
          cy.get('[data-value="all"] > .MuiTypography-root').click();
          cy.wait(2500);

      

          
          

        


  

       
      


       






  })
});

//it('test', function() {});

//it('test', function() {});


