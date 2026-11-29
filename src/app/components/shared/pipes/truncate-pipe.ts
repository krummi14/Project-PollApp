import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe that shortens a text to a maximum length and appends an ellipsis.
 *
 * @example
 * ```html
 * {{ 'What is your favourite programming language?' | truncate: 30 }}
 * <!-- What is your favourite program… -->
 * ```
 */
@Pipe({
  name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
  /**
   * @param value - The text to shorten
   * @param maxLength - Maximum number of characters before the text is cut off (default: 30)
   * @returns The shortened text with an ellipsis, or the unchanged value if it is short enough
   */
  transform(value: string | null | undefined, maxLength = 30): string {
    if (!value) return '';
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength).trimEnd() + '…';
  }
}
