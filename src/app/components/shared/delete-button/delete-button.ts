import { Component, input } from '@angular/core';

/** Reusable button for deleting or resetting inputs. */
@Component({
  selector: 'app-delete-button',
  imports: [],
  templateUrl: './delete-button.html',
  styleUrl: './delete-button.scss',
})
export class DeleteButton {
  /** Accessible name announced by screen readers. */
  readonly ariaLabel = input('Delete content');
  /** Optional tooltip shown on hover; falls back to the accessible name. */
  readonly tooltip = input<string>();
}
