describe('CMS — edit/preview workflow', () => {
  beforeEach(() => {
    cy.visit('/cms');
    // Wait for Vue hydration — event handlers are attached after hydration
    cy.get('[data-hydrated="true"]', { timeout: 15000 }).should('exist');
  });

  it('renders the builder topbar', () => {
    cy.get('.builder-topbar').should('be.visible');
  });

  it('shows edit/preview mode switch', () => {
    cy.get('.mode-switch').should('be.visible');
    cy.contains('.mode-switch-btn', 'Edit').should('exist');
    cy.contains('.mode-switch-btn', 'Preview').should('exist');
  });

  it('starts in edit mode', () => {
    cy.get('.mode-switch-btn.mode-active').should('contain', 'Edit');
  });

  it('switches to preview mode', () => {
    cy.contains('.mode-switch-btn', 'Preview').click();
    cy.get('.mode-switch-btn.mode-active', { timeout: 15000 }).should(
      'contain',
      'Preview',
    );
    cy.get('.preview-full').should('exist');
  });

  it('switches back to edit mode', () => {
    cy.contains('.mode-switch-btn', 'Preview').click();
    cy.contains('.mode-switch-btn', 'Edit').click();
    cy.get('.mode-switch-btn.mode-active', { timeout: 15000 }).should(
      'contain',
      'Edit',
    );
  });

  it('shows empty state with choice cards', () => {
    cy.contains('Start building', { timeout: 15000 }).should('exist');
    cy.contains('Describe a page').should('exist');
    cy.contains('Use a template').should('exist');
  });

  it('opens describe mode from empty state', () => {
    cy.contains('Describe a page').click({ force: true });
    cy.contains('Describe your page', { timeout: 15000 }).should('exist');
    cy.get('.cms-intent-input').should('exist');
  });

  it('opens template picker from empty state', () => {
    cy.contains('Use a template').click({ force: true });
    cy.contains('Choose a template', { timeout: 15000 }).should('exist');
    cy.get('.template-card').should('have.length.at.least', 7);
  });

  it('generates a page from intent', () => {
    cy.contains('Describe a page').click({ force: true });
    cy.get('.cms-intent-input').type(
      'a saas called TestApp with typed IR, edge runtime',
    );
    cy.contains('.cms-intent-btn', 'Generate').click();
    // LLM generation takes ~18s; allow up to 45s for the full round-trip
    cy.contains('TestApp', { timeout: 45000 }).should('exist');
  });

  it('loads a demo from template picker', () => {
    cy.contains('Use a template').click({ force: true });
    cy.contains('.template-card-name', 'Axiom').click({ force: true });
    cy.contains('.title-name', 'Axiom', { timeout: 15000 }).should('exist');
  });

  it('shows device switcher', () => {
    cy.get('.device-switcher').should('exist');
  });

  it('shows undo/redo buttons', () => {
    cy.get('button[title="Undo"]').should('exist');
    cy.get('button[title="Redo"]').should('exist');
  });
});

describe('CMS — demo loading via URL', () => {
  it('loads Axiom demo from ?demo=axiom', () => {
    cy.visit('/cms?demo=axiom');
    cy.get('[data-hydrated="true"]', { timeout: 15000 }).should('exist');
    cy.contains('.title-name', 'Axiom', { timeout: 15000 }).should('exist');
    cy.contains('.demo-badge', 'Reference').should('exist');
  });

  it('loads Pulse demo from ?demo=pulse', () => {
    cy.visit('/cms?demo=pulse');
    cy.get('[data-hydrated="true"]', { timeout: 15000 }).should('exist');
    cy.contains('.title-name', 'Pulse', { timeout: 15000 }).should('exist');
  });
});

describe('CMS — export flow', () => {
  it('exports static HTML', () => {
    cy.visit('/cms?demo=axiom');
    cy.get('[data-hydrated="true"]', { timeout: 15000 }).should('exist');
    // Wait for demo to finish loading
    cy.get('.title-name', { timeout: 15000 }).should('contain', 'Axiom');
    // Ensure transitioning class is gone
    cy.get('.builder-view', { timeout: 15000 }).should(
      'not.have.class',
      'transitioning',
    );
    cy.contains('Export').click();
    cy.contains('Static HTML Export', { timeout: 15000 }).should('exist');
    cy.contains('Download .html').should('exist');
  });
});
