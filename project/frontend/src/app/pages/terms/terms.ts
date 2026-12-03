import { Component } from '@angular/core';

/** Página pública com os termos de uso e a política de privacidade, aceitos no cadastro. */
@Component({
  selector: 'app-terms',
  templateUrl: './terms.html',
})
export class Terms {
  readonly lastUpdate = '03/12/2026';
}
