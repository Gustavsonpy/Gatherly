
import { Component, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '../../icon/icon';

@Component({
  selector: 'generic-input',
  standalone: true,
  imports: [ReactiveFormsModule, Icon],
  template: `
    <div class="flex flex-col">
      <label [for]="id()">{{ label() }}</label>

      <div class="relative">
        <input
          [id]="id()"
          [type]="type() === 'password' && passwordVisible() ? 'text' : type()"
          [formControl]="control()"
          [autocomplete]="autoComplete()"
          [placeholder]="placeholder()"
          [class.date-input]="type() === 'date'"
          [class.pr-16]="type() === 'password'"
          [class]="control().disabled
            ? 'bg-surface-alt dark:bg-surface-muted text-muted cursor-not-allowed'
            : muted() ? 'bg-surface-alt dark:bg-surface-muted' : 'bg-surface'"
          class="border border-primary-dark rounded-md p-2 text-[12px] w-full"
        />

        @if (type() === 'password') {
          <button
            type="button"
            (click)="togglePasswordVisibility()"
            aria-label="Alternar visibilidade da senha"
            [attr.aria-pressed]="passwordVisible()"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-[12px] text-primary-dark cursor-pointer"
          >
            <app-icon
              [name]="passwordVisible() ? 'eye-off' : 'eye'"
              class="w-4 h-4 text-fg"
            />
          </button>
        }
      </div>

      @if (control().disabled && hint()) {
        <p class="text-[12px] text-subtle">{{ hint() }}</p>
      } @else {
        <p
          class="text-[12px] text-red-500"
          [class.invisible]="!(control().invalid && control().touched)"
        >
          {{ errorText() }}
        </p>
      }
    </div>
  `
})
export class GenericInput {
  id = input.required<string>();
  label = input.required<string>();
  control = input.required<FormControl<string | number>>();
  errorMessage = input<string>("Campo inválido");
  type = input<'text' | 'email' | 'password' | 'date' | 'time' | 'number'>('text');
  autoComplete = input<string>('off');
  placeholder = input<string>("");
  muted = input<boolean>(false);
  hint = input<string>('');

  passwordVisible = signal(false);

  errorText(): string {
    const errors = this.control().errors ?? {};

    if (errors['backend']) return errors['backend'];
    if (errors['required']) return 'Campo obrigatório';
    if (errors['maxlength']) return `Máximo de ${errors['maxlength'].requiredLength} caracteres`;
    if (errors['minlength']) return `Mínimo de ${errors['minlength'].requiredLength} caracteres`;
    if (errors['min']) return `O valor mínimo é ${errors['min'].min}`;
    if (errors['max']) return `O valor máximo é ${errors['max'].max}`;
    if (errors['email']) return 'E-mail inválido';
    if (errors['invalidName']) return 'O nome deve conter apenas letras';
    if (errors['mismatch']) return 'As senhas precisam ser iguais';

    return this.errorMessage();
  }

  togglePasswordVisibility(): void {
    this.passwordVisible.update(value => !value);
  }
}
