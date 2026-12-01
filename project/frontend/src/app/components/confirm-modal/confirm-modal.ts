import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../core/confirm/confirm.service';
import { GenericButton } from '../buttons/generic-button';

@Component({
  selector: 'app-confirm-modal',
  imports: [GenericButton],
  template: `
    @if (confirmService.request(); as request) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
        <div role="dialog" aria-modal="true" aria-labelledby="confirm-title"
             class="flex flex-col gap-5 w-full max-w-md rounded-md border border-line-strong bg-surface p-6">
          <h2 id="confirm-title" class="font-bold">Confirmar ação</h2>
          <p class="text-sm text-fg-soft">{{ request.message }}</p>

          <div class="flex gap-3">
            <generic-button variant="secondary" class="w-full" (clicked)="confirmService.cancel()">Cancelar</generic-button>
            <generic-button class="w-full" (clicked)="confirmService.confirm()">Confirmar</generic-button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmModal {
  confirmService = inject(ConfirmService);
}
