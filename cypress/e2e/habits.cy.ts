describe('Habit Management', () => {
    beforeEach(() => {
        cy.visit('/');
        // Clear local storage to start fresh
        cy.clearLocalStorage();
        cy.reload();
    });

    it('should create a new habit', () => {
        const habitTitle = 'Drink Water ' + Date.now();

        // Click FAB to add habit
        cy.get('button.fixed.bottom-24').click();

        // Verify we are on the new habit page
        cy.url().should('include', '/habits/new');

        // Fill out the form
        cy.get('input[formControlName="title"]').type(habitTitle);
        cy.get('input[formControlName="description"]').type('Read 30 pages');

        // Select a color (first one)
        cy.get('.grid.grid-cols-8 button').first().click();

        // Select an icon (first one)
        cy.get('.grid.grid-cols-5 button').first().click();

        // Save
        cy.contains('button', 'Save').click();

        // Verify we are back on dashboard
        cy.url().should('not.include', '/habits/new');

        // Verify habit is listed
        cy.contains(habitTitle).should('be.visible');
    });

    it('should toggle habit completion', () => {
        const habitTitle = 'Exercise';

        // Create a habit first
        cy.get('button.fixed.bottom-24').click();
        cy.get('input[formControlName="title"]').type(habitTitle);
        cy.contains('button', 'Save').click();

        // Find the habit item
        cy.contains(habitTitle).parents('app-habit-item').as('habitItem');

        // Check initial state (not completed)
        cy.get('@habitItem').find('.material-symbols-rounded').should('not.have.class', 'text-white');

        // Click to toggle (click the button, not the container)
        cy.get('@habitItem').find('button').click();

        // Verify completed state (check icon visibility or class)
        // Verify completed (check icon should exist)
        cy.get('@habitItem').find('.material-symbols-rounded').should('contain', 'check');
    });

    it('should persist habits after reload', () => {
        const habitTitle = 'Read Book';

        // Create habit
        cy.get('button.fixed.bottom-24').click();
        cy.get('input[formControlName="title"]').type(habitTitle);
        cy.contains('button', 'Save').click();

        // Reload
        cy.reload();

        // Verify habit still exists
        cy.contains(habitTitle).should('be.visible');
    });
    it('should edit an existing habit', () => {
        const habitTitle = 'Edit Me';
        const newTitle = 'Edited Habit';

        // Create habit
        cy.get('button.fixed.bottom-24').click();
        cy.get('input[formControlName="title"]').type(habitTitle);
        cy.contains('button', 'Save').click();

        // Click to edit (click the body, not the checkbox)
        cy.contains(habitTitle).click();

        // Verify edit page
        cy.url().should('include', '/habits/edit');
        cy.get('input[formControlName="title"]').should('have.value', habitTitle);

        // Update title
        cy.get('input[formControlName="title"]').clear().type(newTitle);
        cy.contains('button', 'Update').click();

        // Verify updated title in list
        cy.contains(newTitle).should('be.visible');
        cy.contains(habitTitle).should('not.exist');
    });

    it('should delete a habit', () => {
        const habitTitle = 'Delete Me';

        // Create habit
        cy.get('button.fixed.bottom-24').click();
        cy.get('input[formControlName="title"]').type(habitTitle);
        cy.contains('button', 'Save').click();

        // Click to edit
        cy.contains(habitTitle).click();

        // Click delete
        cy.get('button span.material-symbols-rounded').contains('delete').click();

        // Confirm dialog (Cypress auto-confirms but good to verify it was called)
        cy.on('window:confirm', () => true);

        // Verify removal
        cy.contains(habitTitle).should('not.exist');
    });
});
