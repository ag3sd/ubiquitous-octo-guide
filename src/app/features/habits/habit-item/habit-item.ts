import { Component, Input, Output, EventEmitter, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Habit } from '../../../core/models/habit.model';
import { checkAnimation } from '../../../core/animations/animations';
import { LongPressDirective } from '../../../shared/directives/long-press.directive';

@Component({
  selector: 'app-habit-item',
  standalone: true,
  imports: [CommonModule, LongPressDirective],
  templateUrl: './habit-item.html',
  styleUrl: './habit-item.scss',
  animations: [checkAnimation]
})
export class HabitItemComponent {
  private router = inject(Router);

  @Input({ required: true }) habit!: Habit;
  @Input() date: string = new Date().toISOString().split('T')[0];
  @Output() toggle = new EventEmitter<void>();

  isCompleted = computed(() => {
    return this.habit.completedDates.includes(this.date);
  });

  onToggle(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.toggle.emit();
  }

  onEdit() {
    this.router.navigate(['/habits/edit', this.habit.id]);
  }
}
