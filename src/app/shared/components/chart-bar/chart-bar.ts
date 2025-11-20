import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ChartData {
    label: string;
    value: number;
    color?: string;
}

@Component({
    selector: 'app-chart-bar',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './chart-bar.html',
    styleUrl: './chart-bar.scss'
})
export class ChartBarComponent {
    @Input({ required: true }) data: ChartData[] = [];
    @Input() height: string = '150px';
    @Input() barColor: string = 'bg-primary';

    maxValue = computed(() => {
        if (this.data.length === 0) return 100;
        return Math.max(...this.data.map(d => d.value), 100); // Default to 100 scale if lower
    });

    getHeight(value: number): string {
        const max = this.maxValue();
        const percentage = (value / max) * 100;
        return `${percentage}%`;
    }
}
