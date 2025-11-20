import { Injectable, signal, computed, effect } from '@angular/core';
import { Category } from '../models/category.model';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private readonly STORAGE_KEY = 'habitnow_categories';

    // Signals
    private categoriesSignal = signal<Category[]>([]);

    // Computed
    readonly categories = computed(() => this.categoriesSignal());

    constructor() {
        this.loadCategories();

        // Auto-save effect
        effect(() => {
            this.saveCategories(this.categoriesSignal());
        });
    }

    private loadCategories() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            this.categoriesSignal.set(JSON.parse(stored));
        } else {
            // Default categories
            this.categoriesSignal.set([
                { id: '1', name: 'Health', color: '#4CAF50', icon: 'fitness_center' },
                { id: '2', name: 'Work', color: '#2196F3', icon: 'work' },
                { id: '3', name: 'Learning', color: '#FFC107', icon: 'school' }
            ]);
        }
    }

    private saveCategories(categories: Category[]) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(categories));
    }

    addCategory(category: Omit<Category, 'id'>) {
        const newCategory: Category = {
            ...category,
            id: crypto.randomUUID()
        };
        this.categoriesSignal.update(cats => [...cats, newCategory]);
    }

    updateCategory(id: string, updates: Partial<Category>) {
        this.categoriesSignal.update(cats =>
            cats.map(c => c.id === id ? { ...c, ...updates } : c)
        );
    }

    deleteCategory(id: string) {
        this.categoriesSignal.update(cats => cats.filter(c => c.id !== id));
    }

    getCategory(id: string): Category | undefined {
        return this.categoriesSignal().find(c => c.id === id);
    }
}
