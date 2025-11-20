describe('Calendar Page', () => {
    beforeEach(() => {
        cy.visit('/calendar');
    });

    it('should display the calendar page', () => {
        cy.contains('h1', 'Calendar').should('be.visible');
        cy.get('main.p-4').should('exist'); // Grid container
    });

    it('should display the current month', () => {
        const now = new Date();
        const monthName = now.toLocaleString('default', { month: 'long' });
        const year = now.getFullYear();
        cy.contains(`${monthName} ${year}`).should('be.visible');
    });

    it('should navigate to previous and next months', () => {
        const now = new Date();
        const currentMonth = now.toLocaleString('default', { month: 'long' });

        // Next month
        cy.get('button span.material-symbols-rounded').contains('chevron_right').click();
        // Verify month changed (basic check: text should change or at least not be same if we check specifically, 
        // but simplest is to just check it doesn't crash and updates text)
        // Let's check that it's NOT the current month anymore
        cy.contains(`${currentMonth} ${now.getFullYear()}`).should('not.exist');

        // Prev month (back to current)
        cy.get('button span.material-symbols-rounded').contains('chevron_left').click();
        cy.contains(`${currentMonth} ${now.getFullYear()}`).should('be.visible');
    });

    it('should highlight the current day', () => {
        const today = new Date().getDate().toString();
        // Look for the day cell with the border-primary class (which indicates today)
        cy.get('.border-primary').should('contain', today);
    });

    it('should navigate from dashboard to calendar via bottom nav', () => {
        cy.visit('/');
        cy.get('nav button').contains('Calendar').click();
        cy.url().should('include', '/calendar');
        cy.contains('h1', 'Calendar').should('be.visible');
    });
});
