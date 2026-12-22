export const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

export const isModalOpen = (): boolean => document.querySelector('[aria-modal="true"]') !== null;
