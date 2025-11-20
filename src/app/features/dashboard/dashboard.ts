import { Component, inject, computed, signal, ElementRef, ViewChild, AfterViewInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HabitService } from '../../core/services/habit.service';
import { CategoryService } from '../../core/services/category.service';
import { TodoService } from '../../core/services/todo.service';
import { HabitListComponent } from '../habits/habit-list/habit-list';
import { TodoListComponent } from '../todos/todo-list/todo-list';
import { HabitItemComponent } from '../habits/habit-item/habit-item';
import { TodoItemComponent } from '../todos/todo-item/todo-item';
import { BottomNavComponent } from '../../shared/components/bottom-nav/bottom-nav';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HabitListComponent, TodoListComponent, HabitItemComponent, TodoItemComponent, BottomNavComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements AfterViewInit {
  private habitService = inject(HabitService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private ngZone = inject(NgZone);

  @ViewChild('dateList') dateListRef?: ElementRef<HTMLDivElement>;

  selectedDate = this.habitService.selectedDateSignal;
  categories = this.categoryService.categories;
  selectedCategoryId = signal<string | null>(null);

  // Infinite Scroll & Year Display
  currentYear = signal(new Date().getFullYear());
  allDates = signal<Date[]>([]);
  private readonly BUFFER_DAYS = 30;
  private isLoadingDates = false;

  constructor(
    private todoService: TodoService
  ) {
    this.initializeDates();
  }

  private initializeDates() {
    const dates = [];
    const today = new Date();
    // Initial range: +/- 30 days
    for (let i = -this.BUFFER_DAYS; i <= this.BUFFER_DAYS; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d);
    }
    this.allDates.set(dates);
  }

  // Unified list of habits and todos
  unifiedItems = computed(() => {
    const habits = this.habitService.habitsForSelectedDate();
    const todos = this.todoService.todosForSelectedDate();
    const catId = this.selectedCategoryId();

    // Filter habits by category if selected
    const filteredHabits = catId ? habits.filter(h => h.categoryId === catId) : habits;

    // Combine and sort (habits first, then todos)
    return [
      ...filteredHabits.map(h => ({ type: 'habit' as const, data: h })),
      ...todos.map(t => ({ type: 'todo' as const, data: t }))
    ];
  });

  isFabMenuOpen = signal(false);

  ngAfterViewInit() {
    // Scroll to today's date on init
    setTimeout(() => {
      this.scrollToDate(new Date());
    }, 100);

    // Attach scroll listener for iOS picker behavior
    // if (this.dateListRef) {
    //   this.dateListRef.nativeElement.addEventListener('scroll', this.onDateScroll.bind(this), { passive: true });
    // }
  }

  // Detect scroll to bottom of main content to switch to next day
  onContentScroll(event: Event) {
    const element = event.target as HTMLElement;
    // Check if scrolled to bottom (with 50px threshold)
    if (element.scrollHeight - element.scrollTop - element.clientHeight < 50) {
      this.debounceNextDay();
    }
  }

  private nextDayTimeout: any;
  private debounceNextDay() {
    if (this.nextDayTimeout) return;

    this.nextDayTimeout = setTimeout(() => {
      const currentDate = new Date(this.selectedDate());
      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() + 1);
      this.onSelectDate(nextDate);
      this.nextDayTimeout = null;
    }, 500); // 500ms debounce to prevent accidental switching
  }

  onDateScroll() {
    if (!this.dateListRef) return;

    const container = this.dateListRef.nativeElement;
    const center = container.scrollTop + container.clientHeight / 2;

    // 1. Update Year Display
    const buttons = Array.from(container.querySelectorAll('.date-button')) as HTMLElement[];
    let closestButton: HTMLElement | null = null;
    let minDiff = Infinity;

    buttons.forEach(btn => {
      const rect = btn.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const btnCenter = (rect.top - containerRect.top) + rect.height / 2 + container.scrollTop;

      const diff = Math.abs(center - btnCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestButton = btn;
      }
    });

    if (closestButton) {
      const dateStr = (closestButton as HTMLElement).getAttribute('data-date');
      if (dateStr) {
        const date = new Date(dateStr);
        if (date.getFullYear() !== this.currentYear()) {
          this.ngZone.run(() => this.currentYear.set(date.getFullYear()));
        }

        if (dateStr !== this.selectedDate()) {
          // Debounce selection to avoid rapid changes
          this.ngZone.run(() => {
            this.selectedDate.set(dateStr);
          });
        }
      }
    }

    // 2. Infinite Scroll Logic
    // const threshold = 200; // pixel threshold to load more
    // // console.log('Scroll:', container.scrollTop, container.scrollHeight, container.clientHeight);

    // if (container.scrollTop < threshold) {
    //   this.prependDates();
    // } else if (container.scrollTop + container.clientHeight > container.scrollHeight - threshold) {
    //   this.appendDates();
    // }
  }

  private prependDates() {
    if (this.isLoadingDates) return;
    this.isLoadingDates = true;
    const currentDates = this.allDates();
    const firstDate = currentDates[0];
    const newDates = [];

    for (let i = 1; i <= this.BUFFER_DAYS; i++) {
      const d = new Date(firstDate);
      d.setDate(firstDate.getDate() - i);
      newDates.unshift(d);
    }

    const container = this.dateListRef!.nativeElement;
    const oldScrollHeight = container.scrollHeight;

    this.ngZone.run(() => {
      this.allDates.update(dates => [...newDates, ...dates]);

      // Restore scroll position after render
      setTimeout(() => {
        const newScrollHeight = container.scrollHeight;
        container.scrollTop += (newScrollHeight - oldScrollHeight);
        this.isLoadingDates = false;
      }, 0);
    });
  }

  private appendDates() {
    if (this.isLoadingDates) return;
    this.isLoadingDates = true;
    const currentDates = this.allDates();
    const lastDate = currentDates[currentDates.length - 1];
    const newDates = [];

    for (let i = 1; i <= this.BUFFER_DAYS; i++) {
      const d = new Date(lastDate);
      d.setDate(lastDate.getDate() + i);
      newDates.push(d);
    }

    this.ngZone.run(() => {
      this.allDates.update(dates => [...dates, ...newDates]);
      setTimeout(() => {
        this.isLoadingDates = false;
      }, 0);
    });
  }

  trackByDate(index: number, date: Date): string {
    return date.toISOString();
  }

  onSelectDate(date: Date) {
    const dateStr = date.toISOString().split('T')[0];
    this.habitService.setSelectedDate(dateStr);
    this.scrollToDate(date);
  }

  toggleHabit(id: string) {
    this.habitService.toggleCompletion(id, this.selectedDate());
  }

  scrollToDate(date: Date) {
    if (!this.dateListRef) return;

    const dateStr = date.toISOString().split('T')[0];
    const container = this.dateListRef.nativeElement;
    const button = container.querySelector(`[data-date="${dateStr}"]`) as HTMLElement;

    if (button) {
      const containerHeight = container.clientHeight;
      const buttonHeight = button.clientHeight;
      const scrollTop = button.offsetTop - (containerHeight / 2) + (buttonHeight / 2);

      container.scrollTo({
        top: scrollTop,
        behavior: 'smooth'
      });
    }
  }

  toggleFabMenu() {
    this.isFabMenuOpen.update(v => !v);
  }

  onAddHabit() {
    this.isFabMenuOpen.set(false);
    this.router.navigate(['/habits/new']);
  }

  onAddTodo() {
    this.isFabMenuOpen.set(false);
    this.router.navigate(['/todos/new']);
  }
  // Swipe Navigation
  private touchStartX = 0;
  private touchEndX = 0;

  onTouchStart(event: TouchEvent) {
    this.touchStartX = event.changedTouches[0].screenX;
  }

  onTouchEnd(event: TouchEvent) {
    this.touchEndX = event.changedTouches[0].screenX;
    this.handleSwipe();
  }

  onMouseDown(event: MouseEvent) {
    this.touchStartX = event.screenX;
  }

  onMouseUp(event: MouseEvent) {
    this.touchEndX = event.screenX;
    this.handleSwipe();
  }

  private handleSwipe() {
    const threshold = 50; // Minimum distance for swipe
    const diff = this.touchStartX - this.touchEndX;

    if (Math.abs(diff) > threshold) {
      const currentDate = new Date(this.selectedDate());
      const nextDate = new Date(currentDate);

      if (diff > 0) {
        // Swipe Left -> Next Day
        nextDate.setDate(currentDate.getDate() + 1);
      } else {
        // Swipe Right -> Previous Day
        nextDate.setDate(currentDate.getDate() - 1);
      }

      this.onSelectDate(nextDate);
    }
  }

  isSelected(date: Date): boolean {
    return this.selectedDate() === date.toISOString().split('T')[0];
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }
}
