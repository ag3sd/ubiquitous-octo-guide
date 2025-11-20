import { Component, inject, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HabitService } from '../../../core/services/habit.service';
import { HabitItemComponent } from '../habit-item/habit-item';
import { staggerListAnimation } from '../../../core/animations/animations';

@Component({
  selector: 'app-habit-list',
  standalone: true,
  imports: [CommonModule, HabitItemComponent],
  templateUrl: './habit-list.html',
  styleUrl: './habit-list.scss',
  animations: [staggerListAnimation]
})
export class HabitListComponent {
  private habitService = inject(HabitService);
  private router = inject(Router);

  categoryId = input<string | null>(null);

  private allHabits = this.habitService.habits;

  habits = computed(() => {
    let list = this.habitService.habitsForSelectedDate();
    const catId = this.categoryId();
    if (catId) {
      list = list.filter(h => h.categoryId === catId);
    }
    return list;
  });
  selectedDate = this.habitService.selectedDateSignal;

  onToggleHabit(habitId: string) {
    this.habitService.toggleCompletion(habitId, this.selectedDate());
  }

  onAddHabit() {
    this.router.navigate(['/habits/new']);
  }
}
