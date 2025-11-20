import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HabitService } from '../../core/services/habit.service';
import { BottomNavComponent } from '../../shared/components/bottom-nav/bottom-nav';

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [CommonModule, BottomNavComponent],
    templateUrl: './calendar.html'
})
export class CalendarComponent {
    private habitService = inject(HabitService);

    currentDate = signal(new Date());

    // Generate days for the current month view
    calendarDays = computed(() => {
        const curr = this.currentDate();
        const year = curr.getFullYear();
        const month = curr.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const days: Date[] = [];

        // Add padding for days before the first of the month
        const startPadding = firstDay.getDay(); // 0 = Sunday
        for (let i = startPadding; i > 0; i--) {
            days.push(new Date(year, month, 1 - i));
        }

        // Add days of the month
        for (let i = 1; i <= lastDay.getDate(); i++) {
            days.push(new Date(year, month, i));
        }

        // Add padding for days after the last of the month (optional, to complete the grid)
        const endPadding = 42 - days.length; // Ensure 6 rows
        for (let i = 1; i <= endPadding; i++) {
            days.push(new Date(year, month + 1, i));
        }

        return days;
    });

    weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    prevMonth() {
        const curr = this.currentDate();
        this.currentDate.set(new Date(curr.getFullYear(), curr.getMonth() - 1, 1));
    }

    nextMonth() {
        const curr = this.currentDate();
        this.currentDate.set(new Date(curr.getFullYear(), curr.getMonth() + 1, 1));
    }

    selectedDate = signal<Date>(new Date());

    selectDate(date: Date) {
        this.selectedDate.set(date);
        this.habitService.setSelectedDate(date.toISOString().split('T')[0]);
    }

    isToday(date: Date): boolean {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    }

    isCurrentMonth(date: Date): boolean {
        return date.getMonth() === this.currentDate().getMonth();
    }

    getCompletionStatus(date: Date): 'none' | 'partial' | 'full' {
        const dateStr = date.toISOString().split('T')[0];
        const habits = this.habitService.habits();

        // Filter habits active on this day (simplified: all habits for now, or check frequency)
        // For simplicity in this view, we'll check all active habits
        // A more advanced check would verify frequency (daily/weekly)

        if (habits.length === 0) return 'none';

        let completedCount = 0;
        let targetCount = 0;
        habits.forEach(h => {
            // Check if habit is completed on this date
            const isCompleted = h.completedDates.includes(dateStr);
            if (isCompleted) completedCount++;
            targetCount++;
        });

        if (completedCount === 0) return 'none';
        if (completedCount === targetCount) return 'full';
        return 'partial';
    }
}
