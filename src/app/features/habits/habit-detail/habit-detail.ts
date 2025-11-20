import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HabitService } from '../../../core/services/habit.service';
import { Habit } from '../../../core/models/habit.model';

@Component({
    selector: 'app-habit-detail',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './habit-detail.html',
    styleUrl: './habit-detail.scss'
})
export class HabitDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private habitService = inject(HabitService);

    habit = signal<Habit | undefined>(undefined);
    currentDate = signal(new Date());

    stats = computed(() => {
        const h = this.habit();
        if (!h) return { current: 0, best: 0, total: 0 };

        const streaks = this.habitService.calculateStreak(h);
        const totalCompleted = h.completedDates.length;

        return {
            ...streaks,
            total: totalCompleted
        };
    });

    weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    calendarDays = computed(() => {
        const curr = this.currentDate();
        const year = curr.getFullYear();
        const month = curr.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const days: Date[] = [];

        const startPadding = firstDay.getDay();
        for (let i = startPadding; i > 0; i--) {
            days.push(new Date(year, month, 1 - i));
        }

        for (let i = 1; i <= lastDay.getDate(); i++) {
            days.push(new Date(year, month, i));
        }

        const endPadding = 42 - days.length;
        for (let i = 1; i <= endPadding; i++) {
            days.push(new Date(year, month + 1, i));
        }

        return days;
    });

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            const h = this.habitService.getHabit(id);
            if (h) {
                this.habit.set(h);
            } else {
                this.router.navigate(['/']);
            }
        }
    }

    onEdit() {
        const h = this.habit();
        if (h) {
            this.router.navigate(['/habits/edit', h.id]);
        }
    }

    onBack() {
        this.router.navigate(['/']);
    }

    prevMonth() {
        const curr = this.currentDate();
        this.currentDate.set(new Date(curr.getFullYear(), curr.getMonth() - 1, 1));
    }

    nextMonth() {
        const curr = this.currentDate();
        this.currentDate.set(new Date(curr.getFullYear(), curr.getMonth() + 1, 1));
    }

    isCurrentMonth(date: Date): boolean {
        return date.getMonth() === this.currentDate().getMonth();
    }

    isCompleted(date: Date): boolean {
        const h = this.habit();
        if (!h) return false;
        const dateStr = date.toISOString().split('T')[0];
        return h.completedDates.includes(dateStr);
    }
}
