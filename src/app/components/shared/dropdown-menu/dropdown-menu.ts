import { Component, output, input, signal, computed, forwardRef, ElementRef, HostListener, viewChildren } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SURVEY_CATEGORIES } from '../utils/survey-categories';

/** Counter for unique listbox ids, so several dropdowns can exist on the same page. */
let nextDropdownId = 0;

/**
 * Dropdown menu for choosing a survey category.
 *
 * Used as a filter on the home page (via `categorySelected`) and as a form control
 * in the create survey form (via `formControlName`).
 */
@Component({
  selector: 'app-dropdown-menu',
  imports: [],
  templateUrl: './dropdown-menu.html',
  styleUrl: './dropdown-menu.scss',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DropdownMenu), multi: true }],
})
export class DropdownMenu implements ControlValueAccessor {
  /** Text shown on the button while no category is selected. */
  readonly placeholder = input('Sort by categories');
  /** Accessible name of the listbox. */
  readonly ariaLabel = input('Sort by categories');
  /** Whether the "All Surveys" option is offered (only useful as a filter). */
  readonly showAllOption = input(true);
  /** Shows the button text in the error color (e.g. required field left empty). */
  readonly invalid = input(false);
  /** Emits the value of the selected category. */
  readonly categorySelected = output<string>();

  readonly categoryOptions = viewChildren<ElementRef<HTMLElement>>('categoryOption');
  readonly listboxId = `category-options-${nextDropdownId++}`;

  /** Available categories, optionally without the "All Surveys" filter option. */
  readonly categories = computed(() =>
    SURVEY_CATEGORIES.filter((category) => this.showAllOption() || category.value !== 'allSurveys'),
  );
  readonly isOpen = signal(false);
  readonly selectedCategory = signal('');
  readonly disabled = signal(false);

  readonly selectedCategoryLabel = computed(
    () => this.categories().find((category) => category.value === this.selectedCategory())?.label ?? this.placeholder(),
  );

  private onChange: (value: string) => void = () => { };
  private onTouched: () => void = () => { };

  constructor(private readonly host: ElementRef<HTMLElement>) { }

  /** Closes the listbox when the user interacts outside this component. */
  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent) {
    if (this.isOpen() && event.target instanceof Node && !this.host.nativeElement.contains(event.target)) {
      this.closeMenu();
    }
  }

  /** Marks the control as touched when the focus leaves the component (e.g. via Tab). */
  onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget;
    if (!(next instanceof Node && this.host.nativeElement.contains(next))) {
      this.closeMenu();
    }
  }

  toggleMenu() {
    if (this.isOpen()) this.closeMenu();
    else if (!this.disabled()) this.isOpen.set(true);
  }

  /** Selects a category and closes the listbox. */
  selectCategory(category: (typeof SURVEY_CATEGORIES)[number]) {
    this.selectedCategory.set(category.value);
    this.onChange(category.value);
    this.categorySelected.emit(category.value);
    this.closeMenu();
  }

  /** Handles listbox keyboard navigation from the trigger button. */
  onTriggerKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.openAndFocusOption(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.openAndFocusOption(this.categories().length - 1);
    } else if (event.key === 'Escape') {
      this.closeMenu();
    }
  }

  /** Handles keyboard selection and navigation within the listbox. */
  onOptionKeyDown(event: KeyboardEvent, index: number) {
    const count = this.categories().length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusOption((index + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusOption((index - 1 + count) % count);
        break;
      case 'Home':
        event.preventDefault();
        this.focusOption(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusOption(count - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectCategory(this.categories()[index]);
        break;
      case 'Escape':
        event.preventDefault();
        this.closeMenu();
        break;
    }
  }

  /** ControlValueAccessor: value set by the form (e.g. on reset). */
  writeValue(value: string | null): void {
    this.selectedCategory.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    if (isDisabled) this.isOpen.set(false);
  }

  /** Closes the listbox; the control counts as touched once the user has interacted with it. */
  private closeMenu() {
    this.isOpen.set(false);
    this.onTouched();
  }

  private openAndFocusOption(index: number) {
    if (this.disabled()) return;
    this.isOpen.set(true);
    queueMicrotask(() => this.focusOption(index));
  }

  private focusOption(index: number) {
    this.categoryOptions()[index]?.nativeElement.focus();
  }
}
