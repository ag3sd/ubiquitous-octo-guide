import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-stats-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './stats-card.html',
    styleUrl: './stats-card.scss'
})
export class StatsCardComponent {
    @Input({ required: true }) title!: string;
    @Input({ required: true }) value!: string | number;
    @Input() subtitle?: string;
    @Input() icon?: string;
    @Input() colorClass: string = 'text-primary';
}
