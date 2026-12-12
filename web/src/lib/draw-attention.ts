const BLINK_CLASS = "attention-blink";

export function drawAttention(ids: string[]): void {
  const target: HTMLElement | undefined = ids
    .map((id: string): HTMLElement | null => document.getElementById(id))
    .find((element: HTMLElement | null): element is HTMLElement => element !== null);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.focus({ preventScroll: true });
  target.classList.remove(BLINK_CLASS);
  void target.offsetWidth;
  target.classList.add(BLINK_CLASS);
  target.addEventListener("animationend", (): void => target.classList.remove(BLINK_CLASS), { once: true });
}
