/// <reference types="cypress" />

describe('Categories Feature', () => {
    beforeEach(() => {
        cy.visit('/');
        // Clear local storage to start fresh
        cy.clearLocalStorage();
    });

    it('should create a new category', () => {
        // Navigate to Habit Form
        cy.get('[data-testid="add-habit-btn"]').click();

        // Verify Category section is present
        cy.contains('label', 'Category').should('be.visible');

        // Open Category Manager
        cy.contains('button', 'Manage').should('be.visible').click();

        // Click New Category
        cy.get('[data-testid="new-category-btn"]').click();

        // Fill form
        cy.get('[data-testid="category-name-input"]').type('Test Category');

        // Save
        cy.get('[data-testid="save-category-btn"]').click();

        // Verify category exists in list
        cy.contains('Test Category').should('be.visible');
    });

    it('should assign a category to a habit', () => {
        // 1. Create a category first (since we clear LS)
        cy.get('[data-testid="add-habit-btn"]').click();
        cy.contains('button', 'Manage').click();
        cy.get('[data-testid="new-category-btn"]').click();
        cy.get('[data-testid="category-name-input"]').type('Work');
        cy.get('[data-testid="save-category-btn"]').click();
        cy.contains('button', 'Done').click(); // Close manager (Done)

        // 2. Select the category
        cy.contains('button', 'Work').click();

        // 3. Fill rest of habit form
        cy.get('input[formControlName="title"]').type('Work Habit');
        cy.contains('button', 'Save').click();

        // 4. Verify on dashboard
        cy.contains('Work Habit').should('be.visible');
    });

    it('should filter habits by category', () => {
        // 1. Create "Work" category and habit
        cy.get('[data-testid="add-habit-btn"]').click();
        cy.contains('button', 'Manage').click();
        cy.get('[data-testid="new-category-btn"]').click();
        cy.get('[data-testid="category-name-input"]').type('Work');
        cy.get('[data-testid="save-category-btn"]').click();
        cy.contains('button', 'Done').click();
        cy.contains('button', 'Work').click();
        cy.get('input[formControlName="title"]').type('Work Habit');
        cy.contains('button', 'Save').click();

        // 2. Create "Health" category and habit
        cy.get('[data-testid="add-habit-btn"]').click();
        cy.contains('button', 'Manage').click();
        cy.get('[data-testid="new-category-btn"]').click();
        cy.get('[data-testid="category-name-input"]').type('Health');
        cy.get('[data-testid="save-category-btn"]').click();
        cy.contains('button', 'Done').click();
        cy.contains('button', 'Health').click();
        cy.get('input[formControlName="title"]').type('Health Habit');
        cy.contains('button', 'Save').click();

        // 3. Verify both visible initially (All selected)
        cy.contains('Work Habit').should('be.visible');
        cy.contains('Health Habit').should('be.visible');

        // 4. Filter by "Work"
        // Note: Dashboard chips are dynamically generated. 
        // We need to click the one that says "Work" in the filter section (top of dashboard)
        // To distinguish from the habit item or other places, we might need a better selector.
        // But for now, assuming "Work" text is unique enough or first occurrence in filter bar.

        // Actually, the filter chips are at the top.
        cy.get('main section:first-child button').contains('Work').click();

        // 5. Verify filtering
        cy.contains('Work Habit').should('be.visible');
        cy.contains('Health Habit').should('not.exist');

        // 6. Filter by "Health"
        cy.get('main section:first-child button').contains('Health').click();
        cy.contains('Health Habit').should('be.visible');
        cy.contains('Work Habit').should('not.exist');

        // 7. Clear filter (All)
        cy.contains('button', 'All').click();
        cy.contains('Work Habit').should('be.visible');
        cy.contains('Health Habit').should('be.visible');
    });
});
