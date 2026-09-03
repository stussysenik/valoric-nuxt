describe('Landing page', () => {
  beforeEach(() => {
    cy.visit('/');
    // Wait for Vue hydration
    cy.get('.landing', { timeout: 10000 }).should('exist');
  });

  it('renders hero with Valoric branding', () => {
    cy.contains('.brand-name', 'Valoric').should('be.visible');
    cy.contains('.hero-title', 'Type a sentence').should('exist');
  });

  it('shows CTA to CMS and Apps', () => {
    cy.contains('.hero-cta', 'Enter the CMS').should('be.visible');
    cy.contains('.hero-cta', 'View Generated Apps').should('be.visible');
  });

  it('renders pipeline visualization', () => {
    cy.contains('.section-title', 'The Pipeline').should('be.visible');
  });

  it('shows featured demo (Axiom)', () => {
    cy.contains('.section-title', 'Featured Demo').should('be.visible');
    cy.contains('.demo-name', 'Axiom').should('be.visible');
  });

  it('lists all demos in grid', () => {
    cy.contains('.section-title', 'All Demos').should('be.visible');
    cy.get('.demo-card').should('have.length.at.least', 7);
  });

  it('navigates to CMS from CTA', () => {
    cy.contains('.hero-cta', 'Enter the CMS').click();
    cy.url().should('include', '/cms');
  });

  it('navigates to Apps page from CTA', () => {
    cy.contains('.hero-cta', 'View Generated Apps').click();
    cy.url().should('include', '/apps');
  });
});
