describe('To-Do List', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should add a new task', () => {
        const taskName = 'Test Task ' + Date.now();

        // Type in the input
        cy.get('input[placeholder="Add a new task..."]').type(taskName);

        // Click the add button (sibling of input)
        cy.get('input[placeholder="Add a new task..."]').next('button').click();

        // Verify it appears in the list
        cy.contains(taskName).should('be.visible');
    });

    it('should mark a task as complete', () => {
        const taskName = 'Task to Complete';

        // Add task
        cy.get('input[placeholder="Add a new task..."]').type(taskName);
        cy.get('input[placeholder="Add a new task..."]').next('button').click();

        // Find the task item and click its checkbox area (first child div)
        cy.contains(taskName)
            .parents('app-todo-item')
            .find('.cursor-pointer')
            .click();

        // Verify it moves to completed section (parent div should be in completed list)
        // We can check if the text has line-through class or if it's under "Completed" header
        cy.contains(taskName).should('have.class', 'line-through');
    });

    it('should delete a task', () => {
        const taskName = 'Task to Delete';

        // Add task
        cy.get('input[placeholder="Add a new task..."]').type(taskName);
        cy.get('input[placeholder="Add a new task..."]').next('button').click();

        // Hover over the item to show delete button (if needed, but click force: true works usually)
        // Find the delete button within the same item
        cy.contains(taskName)
            .parents('app-todo-item')
            .find('button')
            .click({ force: true }); // force because it might be hidden by opacity-0

        // Verify it's gone
        cy.contains(taskName).should('not.exist');
    });
});
