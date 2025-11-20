describe('Calendar Feature', () => {
    beforeEach(() => {
        cy.visit('/calendar');
    });

    it('should display the calendar page', () => {
        cy.contains('Calendar').should('be.visible');
        cy.get('app-bottom-nav').should('be.visible');
    });

    it('should display the current month and year', () => {
        const now = new Date();
        const monthYear = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        cy.contains(monthYear).should('be.visible');
    });

    it('should navigate to the previous and next month', () => {
        const now = new Date();
        const currentMonth = now.getMonth();

        // Click previous
        cy.get('button').find('span').contains('chevron_left').click();

        const prevDate = new Date(now.getFullYear(), currentMonth - 1, 1);
        const prevMonthYear = prevDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        cy.contains(prevMonthYear).should('be.visible');

        // Click next twice to go to next month from current
        cy.get('button').find('span').contains('chevron_right').click(); // Back to current
        cy.get('button').find('span').contains('chevron_right').click(); // To next

        const nextDate = new Date(now.getFullYear(), currentMonth + 1, 1);
        const nextMonthYear = nextDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        cy.contains(nextMonthYear).should('be.visible');
    });

    it('should select a date when clicked', () => {
        // Click on a day (e.g., the 15th)
        // We use {force: true} in case of any overlay issues, but standard click should work.
        // We target the text '15' and find its parent container to check the class.
        cy.contains('span', '15').click();

        // Verify visual feedback (bg-primary-10 class)
        cy.contains('span', '15').parent().should('have.class', 'bg-primary-10');
    });
});
