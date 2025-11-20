import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard';

import { StatsDashboardComponent } from './features/stats/components/stats-dashboard/stats-dashboard';

export const routes: Routes = [
    { path: '', component: DashboardComponent },
    {
        path: 'habits/new',
        loadComponent: () => import('./features/habits/habit-form/habit-form').then(m => m.HabitFormComponent)
    },
    {
        path: 'habits/edit/:id',
        loadComponent: () => import('./features/habits/habit-form/habit-form').then(m => m.HabitFormComponent)
    },
    {
        path: 'todos/new',
        loadComponent: () => import('./features/todos/todo-form/todo-form').then(m => m.TodoFormComponent)
    },
    { path: 'calendar', loadComponent: () => import('./features/calendar/calendar').then(m => m.CalendarComponent) },
    { path: 'stats', component: StatsDashboardComponent },
    { path: '**', redirectTo: '' }
];
