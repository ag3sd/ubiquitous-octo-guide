import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { Todo } from '../models/todo.model';
import { HabitService } from './habit.service';

@Injectable({
    providedIn: 'root'
})
export class TodoService {
    private readonly STORAGE_KEY = 'habitnow_todos';
    private habitService = inject(HabitService);

    // Signals
    private todosSignal = signal<Todo[]>([]);

    // Computed
    readonly todos = computed(() => this.todosSignal());

    readonly todosForSelectedDate = computed(() => {
        const selectedDate = this.habitService.selectedDateSignal();
        return this.todosSignal().filter(todo => {
            // If todo has a due date, only show it on that date
            if (todo.dueDate) {
                return todo.dueDate === selectedDate;
            }
            // Todos without due date: only show if incomplete
            // (Completed todos without due date don't show anywhere)
            return !todo.completed;
        });
    });

    readonly pendingTodos = computed(() =>
        this.todosForSelectedDate().filter(t => !t.completed)
    );

    readonly completedTodos = computed(() =>
        this.todosForSelectedDate().filter(t => t.completed)
    );

    constructor() {
        this.loadTodos();

        // Auto-save effect
        effect(() => {
            this.saveTodos(this.todosSignal());
        });
    }

    private loadTodos() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            this.todosSignal.set(JSON.parse(stored));
        }
    }

    private saveTodos(todos: Todo[]) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(todos));
    }

    addTodo(title: string, dueDate?: string) {
        const newTodo: Todo = {
            id: crypto.randomUUID(),
            title,
            completed: false,
            createdAt: new Date().toISOString(),
            dueDate
        };
        this.todosSignal.update(todos => [newTodo, ...todos]);
    }

    toggleCompletion(id: string) {
        this.todosSignal.update(todos =>
            todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
        );
    }

    deleteTodo(id: string) {
        this.todosSignal.update(todos => todos.filter(t => t.id !== id));
    }
}
