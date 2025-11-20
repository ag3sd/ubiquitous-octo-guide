import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from '../../../core/services/todo.service';
import { HabitService } from '../../../core/services/habit.service';
import { TodoItemComponent } from '../todo-item/todo-item';
import { staggerListAnimation } from '../../../core/animations/animations';

@Component({
    selector: 'app-todo-list',
    standalone: true,
    imports: [CommonModule, FormsModule, TodoItemComponent],
    templateUrl: './todo-list.html',
    styleUrl: './todo-list.scss',
    animations: [staggerListAnimation]
})
export class TodoListComponent {
    private todoService = inject(TodoService);
    private habitService = inject(HabitService);

    newTodoTitle = '';

    pendingTodos = this.todoService.pendingTodos;
    completedTodos = this.todoService.completedTodos;

    onAddTodo() {
        if (this.newTodoTitle.trim()) {
            const selectedDate = this.habitService.selectedDateSignal();
            this.todoService.addTodo(this.newTodoTitle.trim(), selectedDate);
            this.newTodoTitle = '';
        }
    }

    onToggleTodo(id: string) {
        this.todoService.toggleCompletion(id);
    }

    onDeleteTodo(id: string) {
        this.todoService.deleteTodo(id);
    }
}
