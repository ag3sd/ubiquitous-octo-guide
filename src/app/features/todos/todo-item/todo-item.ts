import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Todo } from '../../../core/models/todo.model';
import { checkAnimation } from '../../../core/animations/animations';

@Component({
    selector: 'app-todo-item',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './todo-item.html',
    styleUrl: './todo-item.scss',
    animations: [checkAnimation]
})
export class TodoItemComponent {
    @Input({ required: true }) todo!: Todo;
    @Output() toggle = new EventEmitter<void>();
    @Output() delete = new EventEmitter<void>();

    onToggle() {
        this.toggle.emit();
    }

    onDelete() {
        this.delete.emit();
    }
}
