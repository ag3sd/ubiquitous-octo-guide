describe('Analytics Dashboard', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should navigate to stats page', () => {
        // Click Stats in bottom nav
        cy.get('nav button').contains('Stats').click();

        // Verify URL
        cy.url().should('include', '/stats');

        // Verify Header
        cy.contains('h1', 'Analytics').should('be.visible');
    });

    it('should display stats cards', () => {
        cy.visit('/stats');

        // Check for key sections
        cy.contains('Habits').should('be.visible');
        cy.contains('To-Do List').should('be.visible');

        // Check for specific cards
        cy.contains("Today's Completion").should('be.visible');
        cy.contains('Total Active Habits').should('be.visible');
        cy.contains('Completion Rate').should('be.visible');
    });

    it('should navigate back to dashboard', () => {
        cy.visit('/stats');

        // Click Habits in bottom nav
        cy.get('nav button').contains('Habits').click();

        // Verify URL
        cy.url().should('not.include', '/stats');
        cy.contains('h1', 'HabitNow').should('be.visible');
    });
});
