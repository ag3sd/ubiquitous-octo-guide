import { trigger, transition, style, animate, query, stagger, state } from '@angular/animations';

export const fadeAnimation = trigger('fadeAnimation', [
    transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 }))
    ]),
    transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0 }))
    ])
]);

export const slideInAnimation = trigger('slideInAnimation', [
    transition(':enter', [
        style({ transform: 'translateY(20px)', opacity: 0 }),
        animate('400ms cubic-bezier(0.35, 0, 0.25, 1)', style({ transform: 'translateY(0)', opacity: 1 }))
    ])
]);

export const staggerListAnimation = trigger('staggerList', [
    transition('* => *', [
        query(':enter', [
            style({ opacity: 0, transform: 'translateY(10px)' }),
            stagger('50ms', [
                animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
            ])
        ], { optional: true })
    ])
]);

export const scaleAnimation = trigger('scaleAnimation', [
    state('void', style({ transform: 'scale(0)' })),
    state('*', style({ transform: 'scale(1)' })),
    transition(':enter', [
        animate('200ms cubic-bezier(0.175, 0.885, 0.32, 1.275)')
    ]),
    transition(':leave', [
        animate('150ms ease-in', style({ transform: 'scale(0)' }))
    ])
]);

export const checkAnimation = trigger('checkAnimation', [
    transition(':enter', [
        style({ transform: 'scale(0) rotate(-45deg)', opacity: 0 }),
        animate('300ms cubic-bezier(0.175, 0.885, 0.32, 1.275)', style({ transform: 'scale(1) rotate(0)', opacity: 1 }))
    ]),
    transition(':leave', [
        animate('200ms ease-in', style({ transform: 'scale(0) rotate(45deg)', opacity: 0 }))
    ])
]);
