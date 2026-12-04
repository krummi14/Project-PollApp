import { Pipe, PipeTransform } from '@angular/core';
import { SURVEY_CATEGORIES } from '../utils/survey-categories';

/**
 * Pipe that turns a stored category value into its display label.
 *
 * @example
 * ```html
 * {{ 'teamActivities' | categoryLabel }} <!-- Team Activities -->
 * ```
 */
@Pipe({
  name: 'categoryLabel',
})
export class CategoryLabelPipe implements PipeTransform {
  /**
   * @param value - The stored category value (e.g. `healthAndWellness`)
   * @returns The matching label from `SURVEY_CATEGORIES`, or the unchanged value if it is unknown
   */
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return SURVEY_CATEGORIES.find((category) => category.value === value)?.label ?? value;
  }
}
