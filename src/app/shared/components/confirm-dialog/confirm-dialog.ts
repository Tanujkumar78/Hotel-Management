import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (notification.confirmState(); as modal) {
      <div
        class="fixed inset-0 z-[70] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
        (click)="notification.resolveConfirm(false)"
      >
        <div
          class="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 animate-modal-enter"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start gap-3.5">
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-lg"
              [ngClass]="
                modal.tone === 'danger'
                  ? 'bg-rose-100 text-rose-600'
                  : 'bg-sky-100 text-sky-600'
              "
            >
              {{ modal.tone === 'danger' ? '!' : '?' }}
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-bold text-slate-900">{{ modal.title }}</h3>
              <p class="text-sm text-slate-600 mt-1 leading-relaxed">
                {{ modal.message }}
              </p>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              (click)="notification.resolveConfirm(false)"
              class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition cursor-pointer"
            >
              {{ modal.cancelText || 'Cancel' }}
            </button>
            <button
              type="button"
              (click)="notification.resolveConfirm(true)"
              class="px-4 py-2 rounded-xl text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              [ngClass]="
                modal.tone === 'danger'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-sky-600 hover:bg-sky-700'
              "
            >
              {{ modal.confirmText || 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly notification = inject(NotificationService);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.notification.confirmState()) {
      this.notification.resolveConfirm(false);
    }
  }
}
