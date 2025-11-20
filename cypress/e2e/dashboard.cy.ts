describe('Unified Dashboard', () => {
    beforeEach(() => {
        // Clear local storage to start fresh
        cy.clearLocalStorage();

        // Seed some data
        // Use local date to match app's default selection
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const today = new Date(now.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
        const pastDate = '2023-01-01'; // Safe past date to ensure habits are active

        const habits = [
            { id: '1', title: 'Morning Run', completedDates: [], createdAt: pastDate, color: '#FF5733', icon: 'directions_run', frequency: 'daily' },
            { id: '2', title: 'Read Book', completedDates: [], createdAt: pastDate, color: '#33FF57', icon: 'menu_book', frequency: 'daily' }
        ];
        const todos = [
            { id: '1', title: 'Buy Groceries', completed: false, date: today },
            { id: '2', title: 'Call Mom', completed: true, date: today }
        ];

        localStorage.setItem('habitnow_habits', JSON.stringify(habits));
        localStorage.setItem('habitnow_todos', JSON.stringify(todos));

        cy.visit('/');
        cy.wait(1000);
    });

    it('should display unified list of habits and todos', () => {
        // Check for habits
        cy.get('[data-testid="habit-item"]').should('have.length', 2);
        cy.contains('Morning Run').should('exist');
        cy.contains('Read Book').should('exist');

        // Check for todos
        cy.contains('Buy Groceries').should('be.visible');
        cy.contains('Call Mom').should('be.visible');
    });

    it('should toggle FAB menu and show options', () => {
        // FAB menu should be hidden initially
        cy.contains('New Habit').should('not.be.visible');
        cy.contains('New Task').should('not.be.visible');

        // Click FAB
        cy.get('[data-testid="fab-btn"]').click();

        // Menu options should be visible
        cy.contains('New Habit').should('be.visible');
        cy.contains('New Task').should('be.visible');

        // Click overlay to close
        cy.get('.fixed.inset-0').click({ force: true });
        cy.contains('New Habit').should('not.be.visible');
    });

    it('should navigate to create habit page', () => {
        cy.get('[data-testid="fab-btn"]').click();
        cy.contains('New Habit').click();
        cy.url().should('include', '/habits/new');
    });

    it('should handle New Task action (placeholder for now)', () => {
        cy.get('[data-testid="fab-btn"]').click();
        // We are removing the prompt, so let's verify it DOESN'T use prompt or navigates somewhere
        // For this test, we'll just check the button exists and is clickable
        cy.contains('New Task').should('be.visible');
    });

    it('should toggle habit completion', () => {
        // Initial state: not completed (check button should be transparent/empty)
        // We click the button to toggle
        cy.get('[data-testid="habit-item"]').first().find('button').click();

        // Should now show checkmark
        cy.get('[data-testid="habit-item"]').first().find('span.material-symbols-rounded').contains('check').should('exist');
    });

    it('should navigate to add task page', () => {
        cy.get('[data-testid="fab-btn"]').click(); // Click FAB to open menu
        cy.contains('New Task').click(); // Click "New Task" which should navigate to add task page
        cy.url().should('include', '/todos/new');

        // Go back
        cy.get('button').contains('close').click(); // Assuming close button exists or we use back nav
        cy.url().should('include', '/');
    });

    it('should navigate to edit habit on long press', () => {
        // Trigger long press (mousedown, wait, mouseup) on the inner div which has the directive
        cy.get('[data-testid="habit-item"] > div').first().trigger('mousedown');
        cy.wait(600); // Wait longer than threshold (500ms)
        cy.get('[data-testid="habit-item"] > div').first().trigger('mouseup');

        cy.url().should('include', '/habits/edit/1');
    });

    it('should change date on swipe', () => {
        // Get current selected date
        cy.get('.date-button.selected').invoke('attr', 'data-date').then(currentDate => {
            // Swipe Left (Next Day)
            cy.get('.flex-1.overflow-y-auto').trigger('touchstart', { changedTouches: [{ screenX: 300 }] });
            cy.get('.flex-1.overflow-y-auto').trigger('touchend', { changedTouches: [{ screenX: 100 }] }); // Move left by 200px

            cy.wait(500); // Wait for debounce/animation

            // Verify new date is selected (different from previous)
            cy.get('.date-button.selected').invoke('attr', 'data-date').should('not.equal', currentDate);
        });
    });
});
