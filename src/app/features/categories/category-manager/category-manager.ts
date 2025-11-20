import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
    selector: 'app-category-manager',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="p-4 bg-surface rounded-2xl flex flex-col gap-4">
      <h2 class="text-lg font-bold">Categories</h2>
      
      <!-- List -->
      <div class="flex flex-wrap gap-2">
        <div *ngFor="let cat of categories()" 
             class="px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
             [style.background-color]="cat.color + '20'"
             [style.color]="cat.color"
             (click)="editCategory(cat)">
          <span class="material-symbols-rounded text-base">{{ cat.icon }}</span>
          {{ cat.name }}
        </div>
        
        <button (click)="startNew()" data-testid="new-category-btn" class="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-sm flex items-center gap-1">
          <span class="material-symbols-rounded text-base">add</span>
          New
        </button>
      </div>

      <!-- Form -->
      <form *ngIf="isEditing()" [formGroup]="categoryForm" (ngSubmit)="onSubmit()" 
            class="flex flex-col gap-3 p-3 bg-background rounded-xl border border-white/10">
        
        <div class="flex gap-2">
          <input type="text" formControlName="name" data-testid="category-name-input" placeholder="Category Name" 
                 class="flex-1 bg-transparent border-b border-gray-700 py-1 focus:border-primary focus:outline-none">
        </div>

        <div class="flex gap-2 items-center">
           <!-- Color Picker (Simplified) -->
           <div class="flex gap-1">
             <button *ngFor="let c of colors" type="button" 
                     (click)="categoryForm.patchValue({color: c})"
                     class="w-6 h-6 rounded-full"
                     [style.background-color]="c"
                     [class.ring-2]="categoryForm.value.color === c"
                     [class.ring-white]="categoryForm.value.color === c">
             </button>
           </div>
           
           <div class="flex-1"></div>

           <button type="button" *ngIf="editingId" (click)="onDelete()" class="text-red-500 hover:text-red-400">
             <span class="material-symbols-rounded">delete</span>
           </button>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" (click)="cancel()" class="text-sm text-gray-400 hover:text-white">Cancel</button>
          <button type="submit" [disabled]="categoryForm.invalid" data-testid="save-category-btn" class="text-sm text-primary font-medium disabled:opacity-50">Save</button>
        </div>
      </form>
    </div>
  `
})
export class CategoryManagerComponent {
    private categoryService = inject(CategoryService);
    private fb = inject(FormBuilder);

    categories = this.categoryService.categories;
    isEditing = signal(false);
    editingId: string | null = null;

    colors = ['#4CAF50', '#2196F3', '#FFC107', '#F44336', '#9C27B0'];

    categoryForm = this.fb.group({
        name: ['', Validators.required],
        color: ['#2196F3', Validators.required],
        icon: ['label'] // Default icon
    });

    startNew() {
        this.isEditing.set(true);
        this.editingId = null;
        this.categoryForm.reset({ color: '#2196F3', icon: 'label' });
    }

    editCategory(cat: Category) {
        this.isEditing.set(true);
        this.editingId = cat.id;
        this.categoryForm.patchValue({
            name: cat.name,
            color: cat.color,
            icon: cat.icon
        });
    }

    cancel() {
        this.isEditing.set(false);
        this.editingId = null;
    }

    onSubmit() {
        if (this.categoryForm.valid) {
            const val = this.categoryForm.value;
            const catData = {
                name: val.name!,
                color: val.color!,
                icon: val.icon!
            };

            if (this.editingId) {
                this.categoryService.updateCategory(this.editingId, catData);
            } else {
                this.categoryService.addCategory(catData);
            }
            this.cancel();
        }
    }

    onDelete() {
        if (this.editingId && confirm('Delete this category?')) {
            this.categoryService.deleteCategory(this.editingId);
            this.cancel();
        }
    }
}
