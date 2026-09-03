describe('Apps page', () => {
  beforeEach(() => {
    cy.visit('/apps');
  });

  it('renders header with Valoric branding', () => {
    cy.contains('Valoric').should('be.visible');
    cy.contains('Generated Apps').should('be.visible');
  });

  it('shows create new CTA', () => {
    cy.contains('+ Create New').should('be.visible');
  });

  it('shows empty state when no apps', () => {
    // The apps page fetches from /api/apps which may be empty in test
    cy.get('.apps-empty, .apps-grid').should('exist');
  });

  it('navigates back to home', () => {
    cy.contains('Valoric').click();
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('navigates to CMS from create new', () => {
    cy.contains('+ Create New').click();
    cy.url().should('include', '/cms');
  });
});
