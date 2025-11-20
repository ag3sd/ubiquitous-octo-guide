describe('Habit Management', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should create a new habit', () => {
        // Navigate to create page
        cy.get('[data-testid="add-habit-btn"]').click();
        // Alternatively, if FAB doesn't have a unique class, we might need to be more specific:
        // cy.contains('add').click(); 

        // Fill form
        cy.get('input[formControlName="title"]').type('Test Habit');
        cy.get('input[formControlName="description"]').type('This is a test habit');

        // Submit
        cy.contains('button', 'Save').click();

        // Verify redirection to dashboard and presence of new habit
        cy.url().should('eq', Cypress.config().baseUrl + '/');
        cy.contains('Test Habit').should('be.visible');
    });

    it('should edit an existing habit', () => {
        // Create a habit first
        cy.visit('/habits/new');
        cy.get('input[formControlName="title"]').type('Habit to Edit');
        cy.contains('button', 'Save').click();

        // Click on the habit item (not the check button) to go to edit
        // The check button has a click stopPropagation, so clicking the main div works.
        cy.contains('Habit to Edit').click();

        // Verify we are on the edit page
        cy.url().should('include', '/habits/edit/');

        // Change title
        cy.get('input[formControlName="title"]').clear().type('Edited Habit');
        cy.contains('button', 'Update').click();

        // Verify change
        cy.contains('Edited Habit').should('be.visible');
        cy.contains('Habit to Edit').should('not.exist');
    });

    it('should delete a habit', () => {
        // Create habit
        cy.visit('/habits/new');
        cy.get('input[formControlName="title"]').type('Habit to Delete');
        cy.contains('button', 'Save').click();

        // Navigate to edit page
        cy.contains('Habit to Delete').click();

        // Click delete button (assuming there is one, usually red or with trash icon)
        // Based on habit-form.ts, there is an onDelete method. Let's assume a button with 'Delete' text or trash icon.
        // We'll try to find a button that looks like a delete button.
        cy.get('button').contains('delete').click(); // Material icon name often used as text
        // Or if it's a text button: cy.contains('Delete').click();
        // Let's try finding the button with the trash icon.

        // Handle confirmation dialog
        cy.on('window:confirm', () => true);

        // Verify deletion
        cy.contains('Habit to Delete').should('not.exist');
    });
});
