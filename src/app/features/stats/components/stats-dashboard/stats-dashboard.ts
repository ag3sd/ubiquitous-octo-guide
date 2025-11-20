import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsService } from '../../services/stats.service';
import { StatsCardComponent } from '../stats-card/stats-card';
import { ChartBarComponent } from '../../../../shared/components/chart-bar/chart-bar';
import { BottomNavComponent } from '../../../../shared/components/bottom-nav/bottom-nav';

@Component({
    selector: 'app-stats-dashboard',
    standalone: true,
    imports: [CommonModule, StatsCardComponent, ChartBarComponent, BottomNavComponent],
    templateUrl: './stats-dashboard.html',
    styleUrl: './stats-dashboard.scss'
})
export class StatsDashboardComponent {
    private statsService = inject(StatsService);

    // Habits
    totalHabits = this.statsService.totalHabits;
    todaysCompletion = this.statsService.todaysCompletionRate;
    currentStreak = this.statsService.currentStreak;
    bestStreak = this.statsService.bestStreak;
    perfectDays = this.statsService.perfectDays;
    weeklyCompletion = this.statsService.weeklyCompletion;

    // Todos
    totalTodos = this.statsService.totalTodos;
    todoCompletion = this.statsService.todoCompletionRate;
    pendingTodos = this.statsService.pendingTodosCount;
    completedTodos = this.statsService.completedTodosCount;
}
