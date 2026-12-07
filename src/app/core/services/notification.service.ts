import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  title: string;
  message: string;
  type: ToastType;
  durationMs: number;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'danger' | 'primary';
}

interface ActiveConfirm extends ConfirmOptions {
  resolve: (result: boolean) => void;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  readonly toasts = signal<ToastItem[]>([]);
  readonly confirmState = signal<ActiveConfirm | null>(null);

  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(
    message: string,
    type: ToastType = 'info',
    title?: string,
    durationMs = 3500,
  ): void {
    const id = this.nextId++;
    const resolvedTitle = title ?? this.defaultTitle(type);

    this.toasts.update((list) => [
      ...list,
      { id, title: resolvedTitle, message, type, durationMs },
    ]);

    const timer = setTimeout(() => this.dismiss(id), durationMs);
    this.timers.set(id, timer);
  }

  success(message: string, title = 'Success', durationMs = 3500): void {
    this.show(message, 'success', title, durationMs);
  }

  error(message: string, title = 'Error', durationMs = 4000): void {
    this.show(message, 'error', title, durationMs);
  }

  info(message: string, title = 'Notice', durationMs = 3500): void {
    this.show(message, 'info', title, durationMs);
  }

  warning(message: string, title = 'Warning', durationMs = 3500): void {
    this.show(message, 'warning', title, durationMs);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  confirm(options: ConfirmOptions): Promise<boolean> {
    const current = this.confirmState();
    if (current) {
      current.resolve(false);
    }

    return new Promise<boolean>((resolve) => {
      this.confirmState.set({
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        tone: 'danger',
        ...options,
        resolve,
      });
    });
  }

  resolveConfirm(accepted: boolean): void {
    const current = this.confirmState();
    if (!current) return;
    this.confirmState.set(null);
    current.resolve(accepted);
  }

  private defaultTitle(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'Success';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Warning';
      default:
        return 'Notice';
    }
  }
}
