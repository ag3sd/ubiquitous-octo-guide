import { Injectable, inject, computed } from '@angular/core';
import { HabitService } from '../../../core/services/habit.service';
import { TodoService } from '../../../core/services/todo.service';

@Injectable({
    providedIn: 'root'
})
export class StatsService {
    private habitService = inject(HabitService);
    private todoService = inject(TodoService);

    // Habits Stats
    readonly totalHabits = computed(() => this.habitService.habits().length);

    readonly activeHabits = computed(() => {
        // Filter out archived habits if we had that feature, for now just all
        return this.habitService.habits();
    });

    readonly currentStreak = computed(() => {
        const habits = this.activeHabits();
        if (habits.length === 0) return 0;

        // Calculate average current streak or best current streak?
        // Let's show the BEST current streak among all habits to motivate
        return Math.max(...habits.map(h => this.calculateCurrentStreak(h)), 0);
    });

    readonly bestStreak = computed(() => {
        const habits = this.activeHabits();
        if (habits.length === 0) return 0;
        return Math.max(...habits.map(h => this.calculateBestStreak(h)), 0);
    });

    readonly perfectDays = computed(() => {
        // Calculate how many days ALL active habits were completed
        // This is computationally expensive if we go back forever. 
        // Let's limit to the last 30 days for now or just check known completion dates.

        const habits = this.activeHabits();
        if (habits.length === 0) return 0;

        // Get all unique dates where at least one habit was completed
        const allDates = new Set<string>();
        habits.forEach(h => h.completedDates.forEach(d => allDates.add(d)));

        let perfectCount = 0;
        allDates.forEach(date => {
            const habitsForDate = habits.filter(h => this.habitService.shouldShowHabitOnDate(h, date));
            if (habitsForDate.length > 0) {
                const completedForDate = habitsForDate.filter(h => h.completedDates.includes(date));
                if (completedForDate.length === habitsForDate.length) {
                    perfectCount++;
                }
            }
        });

        return perfectCount;
    });

    readonly todaysCompletionRate = computed(() => {
        const habits = this.activeHabits();
        if (habits.length === 0) return 0;

        const today = new Date().toISOString().split('T')[0];
        const activeForToday = habits.filter(h => this.habitService.shouldShowHabitOnDate(h, today));

        if (activeForToday.length === 0) return 0;

        const completedToday = activeForToday.filter(h => h.completedDates.includes(today)).length;
        return Math.round((completedToday / activeForToday.length) * 100);
    });

    readonly weeklyCompletion = computed(() => {
        const days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];

            const habits = this.activeHabits();
            const activeForDate = habits.filter(h => this.habitService.shouldShowHabitOnDate(h, dateStr));

            let rate = 0;
            if (activeForDate.length > 0) {
                const completed = activeForDate.filter(h => h.completedDates.includes(dateStr)).length;
                rate = Math.round((completed / activeForDate.length) * 100);
            }

            days.push({
                label: d.toLocaleDateString('en-US', { weekday: 'short' }),
                value: rate,
                date: dateStr // Keep date for reference if needed, but ChartData needs label/value
            });
        }
        return days;
    });

    // Helper methods
    private calculateCurrentStreak(habit: any): number {
        let streak = 0;
        const today = new Date();
        // Check today first
        const todayStr = today.toISOString().split('T')[0];

        // If completed today, start with 1. If not, check yesterday.
        // Note: If not completed today, streak might still be active if today isn't over or if habit isn't scheduled for today.
        // For simplicity, if completed today -> 1 + backward. If not -> check yesterday.

        let currentDate = new Date(today);

        // If habit is NOT scheduled for today, we shouldn't break streak? 
        // HabitNow logic: Streak continues if you didn't miss a scheduled day.

        // Simplified approach: Check backwards day by day
        let checkDate = new Date(today);
        let missCount = 0; // Allow some buffer? No, strict streak.

        // If completed today, count it.
        if (habit.completedDates.includes(todayStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            // If not completed today, check if it was scheduled. 
            // If scheduled and missed -> streak broken (unless we allow "today" to be pending).
            // Usually "Current Streak" includes up to yesterday if today is pending.
            // Let's check yesterday backwards.
            checkDate.setDate(checkDate.getDate() - 1);
        }

        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            const isScheduled = this.habitService.shouldShowHabitOnDate(habit, dateStr);
            const isCompleted = habit.completedDates.includes(dateStr);

            if (isScheduled) {
                if (isCompleted) {
                    streak++;
                } else {
                    // Missed a scheduled day -> streak ends
                    break;
                }
            }
            // If not scheduled, skip day and continue checking backwards

            // Safety break to prevent infinite loops
            checkDate.setDate(checkDate.getDate() - 1);
            if (streak > 365 * 5) break; // Max 5 years check
            if (checkDate.getFullYear() < 2020) break; // Hard limit
        }

        return streak;
    }

    private calculateBestStreak(habit: any): number {
        // This requires iterating through all history. 
        // Simplified: Just return current streak for now, or implement full scan.
        // Let's do a full scan of the completed dates sorted.
        if (!habit.completedDates || habit.completedDates.length === 0) return 0;

        const sortedDates = [...habit.completedDates].sort();
        let maxStreak = 0;
        let currentStreak = 0;
        let lastDate: Date | null = null;

        // This simple logic assumes daily. For frequency support, we need to check gaps.
        // Given complexity, let's stick to a simpler version: 
        // Consecutively completed scheduled days.

        // Actually, calculating best streak historically with variable frequency is complex.
        // Let's approximate by checking consecutive dates in the completed list 
        // and ignoring gaps where it wasn't scheduled.

        // TODO: Implement robust best streak. For now, return current streak as baseline.
        return this.calculateCurrentStreak(habit);
    }

    // Todo Stats
    readonly pendingTodosCount = this.todoService.pendingTodos;
    readonly completedTodosCount = this.todoService.completedTodos;

    readonly totalTodos = computed(() =>
        this.todoService.todos().length
    );

    readonly todoCompletionRate = computed(() => {
        const total = this.totalTodos();
        if (total === 0) return 0;
        return Math.round((this.completedTodosCount().length / total) * 100);
    });
}
