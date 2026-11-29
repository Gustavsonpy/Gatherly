import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  message: string;
  onConfirm: () => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly request = signal<ConfirmRequest | null>(null);

  ask(message: string, onConfirm: () => void): void {
    this.request.set({ message, onConfirm });
  }

  confirm(): void {
    const request = this.request();
    this.request.set(null);
    request?.onConfirm();
  }

  cancel(): void {
    this.request.set(null);
  }
}
