export type HabitFrequency = 'daily' | 'weekly' | 'monthly';

export interface Habit {
    id: string;
    title: string;
    description?: string;
    color: string;
    icon: string; // Material symbol name
    frequency: HabitFrequency;
    targetCount: number; // e.g., 3 times a day
    completedDates: string[]; // ISO date strings (YYYY-MM-DD)
    categoryId?: string;
    createdAt: string;
}
