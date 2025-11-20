import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HabitService } from '../../../core/services/habit.service';
import { CategoryService } from '../../../core/services/category.service';
import { CategoryManagerComponent } from '../../categories/category-manager/category-manager';

@Component({
  selector: 'app-habit-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CategoryManagerComponent],
  templateUrl: './habit-form.html',
  styleUrl: './habit-form.scss'
})
export class HabitFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private habitService = inject(HabitService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEditMode = signal(false);
  habitId: string | null = null;
  showCategoryManager = signal(false);

  categories = this.categoryService.categories;

  habitForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    color: ['#2196F3', Validators.required],
    icon: ['star', Validators.required],
    frequency: ['daily', Validators.required],
    targetCount: [1, [Validators.required, Validators.min(1)]],
    categoryId: ['']
  });

  colors = [
    '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5',
    '#2196F3', '#03A9F4', '#00BCD4', '#009688', '#4CAF50',
    '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800', '#FF5722'
  ];

  icons = [
    'star', 'fitness_center', 'water_drop', 'book', 'code',
    'meditation', 'bed', 'restaurant', 'work', 'school',
    'local_florist', 'pets', 'directions_run', 'pedal_bike', 'pool'
  ];

  ngOnInit() {
    this.habitId = this.route.snapshot.paramMap.get('id');
    if (this.habitId) {
      this.isEditMode.set(true);
      const habit = this.habitService.getHabit(this.habitId);
      if (habit) {
        this.habitForm.patchValue({
          title: habit.title,
          description: habit.description,
          color: habit.color,
          icon: habit.icon,
          frequency: habit.frequency,
          targetCount: habit.targetCount,
          categoryId: habit.categoryId || ''
        });
      } else {
        this.router.navigate(['/']);
      }
    }
  }

  onSubmit() {
    if (this.habitForm.valid) {
      const formValue = this.habitForm.value;
      const habitData = {
        title: formValue.title!,
        description: formValue.description || '',
        color: formValue.color!,
        icon: formValue.icon!,
        frequency: formValue.frequency as any,
        targetCount: formValue.targetCount!,
        categoryId: formValue.categoryId || undefined
      };

      if (this.isEditMode() && this.habitId) {
        this.habitService.updateHabit(this.habitId, habitData);
      } else {
        this.habitService.addHabit(habitData);
      }
      this.router.navigate(['/']);
    }
  }

  onDelete() {
    if (this.isEditMode() && this.habitId) {
      if (confirm('Are you sure you want to delete this habit?')) {
        this.habitService.deleteHabit(this.habitId);
        this.router.navigate(['/']);
      }
    }
  }

  onCancel() {
    this.router.navigate(['/']);
  }

  toggleCategoryManager() {
    this.showCategoryManager.update(v => !v);
  }
}
