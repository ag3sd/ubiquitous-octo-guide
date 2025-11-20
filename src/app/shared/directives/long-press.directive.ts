import { Directive, Output, EventEmitter, HostListener } from '@angular/core';

@Directive({
    selector: '[appLongPress]',
    standalone: true
})
export class LongPressDirective {
    @Output() longPress = new EventEmitter<void>();

    private timeout: any;
    private isLongPressing = false;
    private readonly THRESHOLD = 500; // 500ms for long press

    @HostListener('mousedown', ['$event'])
    @HostListener('touchstart', ['$event'])
    onMouseDown(event: Event) {
        console.log('LongPress: MouseDown');
        this.isLongPressing = false;
        this.timeout = setTimeout(() => {
            console.log('LongPress: Triggered');
            this.isLongPressing = true;
            this.longPress.emit();
        }, this.THRESHOLD);
    }

    @HostListener('mouseup')
    @HostListener('mouseleave')
    @HostListener('touchend')
    @HostListener('touchcancel')
    onMouseUp() {
        if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
        }
    }

    @HostListener('click', ['$event'])
    onClick(event: Event) {
        // Prevent click if it was a long press
        if (this.isLongPressing) {
            event.preventDefault();
            event.stopPropagation();
        }
    }
}
