import { Component, computed, input } from '@angular/core';

/** Progress bar, e.g. for displaying voting results. */
@Component({
  selector: 'app-progress-bar',
  imports: [],
  templateUrl: './progress-bar.html',
  styleUrl: './progress-bar.scss',
})
export class ProgressBar {
  /** Current value. */
  readonly value = input.required<number>();
  /** Maximum value. */
  readonly max = input.required<number>();
  /** Fill level in percent, limited to the range 0–100. */
  readonly percentage = computed(() => {
    const max = this.max();

    if (max <= 0) {
      return 0;
    }

    return Math.min(100, Math.max(0, (this.value() / max) * 100));
  });
}
