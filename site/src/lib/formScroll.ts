/**
 * Scroll the first invalid FormItem (`[data-form-error="true"]`) into the safe center
 * of the viewport and focus its first interactive control so sticky FormActions never
 * hide validation errors.
 */
export function scrollToFirstFormError(root: ParentNode = document) {
  requestAnimationFrame(() => {
    const target = root.querySelector<HTMLElement>('[data-form-error="true"]');
    if (!target) return;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    }
    const control = target.querySelector<HTMLElement>(
      'input:not([disabled]), textarea:not([disabled]), button[role="combobox"]:not([disabled]), select:not([disabled])'
    );
    control?.focus({ preventScroll: true });
  });
}
