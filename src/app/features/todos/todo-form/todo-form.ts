import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TodoService } from '../../../core/services/todo.service';
import { BottomNavComponent } from '../../../shared/components/bottom-nav/bottom-nav';

@Component({
    selector: 'app-todo-form',
    standalone: true,
    imports: [CommonModule, FormsModule, BottomNavComponent],
    template: `
    <div class="h-screen flex flex-col bg-background">
      <!-- Header -->
      <header class="flex items-center justify-between p-4">
        <button (click)="onCancel()" class="text-gray-400 hover:text-white">
          <span class="material-symbols-rounded text-3xl">close</span>
        </button>
        <h1 class="text-xl font-semibold text-white">New Task</h1>
        <button (click)="onSave()" [disabled]="!title()" 
          class="text-primary font-medium disabled:opacity-50 disabled:cursor-not-allowed">
          Save
        </button>
      </header>

      <!-- Form -->
      <div class="flex-1 p-6 flex flex-col gap-6">
        <!-- Title Input -->
        <div class="flex flex-col gap-2">
          <label class="text-gray-400 text-sm">Task Name</label>
          <input type="text" [(ngModel)]="title" 
            placeholder="What needs to be done?"
            class="bg-surface text-white p-4 rounded-2xl border-none focus:ring-2 focus:ring-primary outline-none text-lg placeholder-gray-600">
        </div>

        <!-- Due Date -->
        <div class="flex flex-col gap-2">
          <label class="text-gray-400 text-sm">Due Date (Optional)</label>
          <input type="date" [(ngModel)]="dueDate"
            class="bg-surface text-white p-4 rounded-2xl border-none focus:ring-2 focus:ring-primary outline-none">
        </div>
      </div>
      
      <app-bottom-nav></app-bottom-nav>
    </div>
  `
})
export class TodoFormComponent {
    private todoService = inject(TodoService);
    private router = inject(Router);

    title = signal('');
    dueDate = signal(new Date().toISOString().split('T')[0]);

    onCancel() {
        this.router.navigate(['/dashboard']);
    }

    onSave() {
        if (this.title()) {
            this.todoService.addTodo(this.title(), this.dueDate());
            this.router.navigate(['/dashboard']);
        }
    }
}
