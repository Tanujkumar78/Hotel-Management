import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NotificationService, ToastType } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="fixed top-4 right-4 z-[60] flex flex-col gap-3 w-[min(92vw,370px)] pointer-events-none"
      aria-live="polite"
    >
      @for (toast of notification.toasts(); track toast.id) {
        <div
          class="pointer-events-auto relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-md border shadow-xl shadow-slate-900/10 animate-toast-enter"
          [ngClass]="cardBorderClass(toast.type)"
        >
          <div class="p-4 flex items-start gap-3">
            <div
              class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm"
              [ngClass]="iconBadgeClass(toast.type)"
            >
              @switch (toast.type) {
                @case ('success') { ✓ }
                @case ('error') { ! }
                @case ('warning') { ⚠ }
                @default { i }
              }
            </div>

            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-slate-900 leading-tight">
                {{ toast.title }}
              </p>
              <p class="text-xs text-slate-600 mt-0.5 break-words leading-relaxed">
                {{ toast.message }}
              </p>
            </div>

            <button
              type="button"
              (click)="notification.dismiss(toast.id)"
              class="text-slate-400 hover:text-slate-700 text-base leading-none px-1 cursor-pointer"
              aria-label="Close notification"
            >
              ×
            </button>
          </div>

          <!-- Animated increasing progress bar -->
          <div class="h-1 w-full bg-slate-100">
            <div
              class="h-full animate-toast-progress"
              [ngClass]="progressBarClass(toast.type)"
              [style.animation-duration.ms]="toast.durationMs"
            ></div>
          </div>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly notification = inject(NotificationService);

  cardBorderClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'border-emerald-200';
      case 'error':
        return 'border-rose-200';
      case 'warning':
        return 'border-amber-200';
      default:
        return 'border-sky-200';
    }
  }

  iconBadgeClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'bg-emerald-100 text-emerald-700';
      case 'error':
        return 'bg-rose-100 text-rose-700';
      case 'warning':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-sky-100 text-sky-700';
    }
  }

  progressBarClass(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'bg-gradient-to-r from-emerald-400 to-emerald-600';
      case 'error':
        return 'bg-gradient-to-r from-rose-400 to-rose-600';
      case 'warning':
        return 'bg-gradient-to-r from-amber-400 to-amber-500';
      default:
        return 'bg-gradient-to-r from-sky-400 to-cyan-500';
    }
  }
}
