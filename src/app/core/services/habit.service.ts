import { Injectable, signal, computed, effect } from '@angular/core';
import { Habit } from '../models/habit.model';

@Injectable({
    providedIn: 'root'
})
export class HabitService {
    private readonly STORAGE_KEY = 'habitnow_habits';

    // Signals
    private habitsSignal = signal<Habit[]>([]);
    selectedDateSignal = signal<string>(new Date().toISOString().split('T')[0]);

    // Computed
    readonly habits = computed(() => this.habitsSignal());

    readonly habitsForSelectedDate = computed(() => {
        const date = this.selectedDateSignal();
        const allHabits = this.habitsSignal();

        return allHabits.filter(habit => this.shouldShowHabitOnDate(habit, date));
    });

    constructor() {
        this.loadHabits();

        // Auto-save effect
        effect(() => {
            this.saveHabits(this.habitsSignal());
        });
    }

    private loadHabits() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            this.habitsSignal.set(JSON.parse(stored));
        }
    }

    private saveHabits(habits: Habit[]) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(habits));
    }

    addHabit(habit: Omit<Habit, 'id' | 'createdAt' | 'completedDates'>) {
        const newHabit: Habit = {
            ...habit,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            completedDates: []
        };
        this.habitsSignal.update(habits => [...habits, newHabit]);
    }

    updateHabit(id: string, updates: Partial<Habit>) {
        this.habitsSignal.update(habits =>
            habits.map(h => h.id === id ? { ...h, ...updates } : h)
        );
    }

    deleteHabit(id: string) {
        this.habitsSignal.update(habits => habits.filter(h => h.id !== id));
    }

    getHabit(id: string): Habit | undefined {
        return this.habitsSignal().find(h => h.id === id);
    }

    toggleCompletion(habitId: string, date: string) {
        this.habitsSignal.update(habits =>
            habits.map(h => {
                if (h.id !== habitId) return h;

                const isCompleted = h.completedDates.includes(date);
                const newCompletedDates = isCompleted
                    ? h.completedDates.filter(d => d !== date)
                    : [...h.completedDates, date];

                return { ...h, completedDates: newCompletedDates };
            })
        );
    }

    setSelectedDate(date: string) {
        this.selectedDateSignal.set(date);
    }

    shouldShowHabitOnDate(habit: Habit, date: string): boolean {
        const habitDate = new Date(habit.createdAt);
        const checkDate = new Date(date);

        // Don't show if date is before creation
        if (checkDate < new Date(habitDate.setHours(0, 0, 0, 0))) {
            return false;
        }

        // Monthly habits show once per month (on the date they were created)
        if (habit.frequency === 'monthly') {
            return checkDate.getDate() === habitDate.getDate();
        }

        // For now, assume daily for others
        return true;
    }

    calculateStreak(habit: Habit): { current: number; best: number } {
        const dates = [...habit.completedDates].sort();
        if (dates.length === 0) return { current: 0, best: 0 };

        let currentStreak = 0;
        let bestStreak = 0;
        let tempStreak = 0;

        // Calculate Best Streak
        for (let i = 0; i < dates.length; i++) {
            if (i === 0) {
                tempStreak = 1;
            } else {
                const prev = new Date(dates[i - 1]);
                const curr = new Date(dates[i]);
                const diffTime = Math.abs(curr.getTime() - prev.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    tempStreak++;
                } else {
                    tempStreak = 1;
                }
            }
            if (tempStreak > bestStreak) bestStreak = tempStreak;
        }

        // Calculate Current Streak
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const lastCompleted = dates[dates.length - 1];

        if (lastCompleted === today || lastCompleted === yesterday) {
            // Iterate backwards from last completed
            currentStreak = 1;
            for (let i = dates.length - 1; i > 0; i--) {
                const curr = new Date(dates[i]);
                const prev = new Date(dates[i - 1]);
                const diffTime = Math.abs(curr.getTime() - prev.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    break;
                }
            }
        }

        return { current: currentStreak, best: bestStreak };
    }
}
