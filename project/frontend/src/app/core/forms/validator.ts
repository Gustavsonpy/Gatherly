import { AbstractControl, ValidationErrors } from '@angular/forms';

export function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmControl = group.get('confirm_password');

  if (!confirmControl) return null;

  if (password !== confirmControl.value) {
    confirmControl.setErrors({ ...confirmControl.errors, mismatch: true });
    return { passwordsMismatch: true };
  }

  if (confirmControl.hasError('mismatch')) {
    const { mismatch, ...rest } = confirmControl.errors ?? {};
    confirmControl.setErrors(Object.keys(rest).length ? rest : null);
  }

  return null;
}

const NAME_REGEX = /^[\p{L}\s'.-]+$/u;
const EMAIL_REGEX = /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/;

export function nameValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value ?? '';
  if (!value) return null;
  return NAME_REGEX.test(value.trim()) ? null : { invalidName: true };
}

export function emailValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value ?? '';
  if (!value) return null;
  return EMAIL_REGEX.test(value.trim()) ? null : { email: true };
}
