import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
    selector: 'app-bottom-nav',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './bottom-nav.html',
    styleUrl: './bottom-nav.scss'
})
export class BottomNavComponent {
    private router = inject(Router);

    isActive(route: string): boolean {
        return this.router.url === route;
    }
}
