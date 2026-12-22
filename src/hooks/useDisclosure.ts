import { useCallback, useEffect, useState } from 'react';

type DisclosureState = 'closed' | 'opening' | 'open' | 'closing';

/** Длительности должны совпадать с анимациями в `components/ui/ui.css`. */
const DURATIONS_MS = {
  dropdown: { open: 160, close: 120 },
  drawer: { open: 220, close: 140 },
  sheet: { open: 240, close: 140 },
} as const;

type Surface = keyof typeof DURATIONS_MS;

const toOpening = (state: DisclosureState): DisclosureState => (state === 'open' ? state : 'opening');
const toClosing = (state: DisclosureState): DisclosureState => (state === 'closed' ? state : 'closing');

/** Держит элемент в DOM, пока идёт анимация закрытия. */
const useDisclosureState = (surface: Surface, initiallyOpen: boolean) => {
  const [state, setState] = useState<DisclosureState>(initiallyOpen ? 'open' : 'closed');
  const { open: openMs, close: closeMs } = DURATIONS_MS[surface];

  useEffect(() => {
    if (state !== 'opening' && state !== 'closing') return undefined;
    const [next, delay] = state === 'opening' ? (['open', openMs] as const) : (['closed', closeMs] as const);
    const id = window.setTimeout(() => setState(next), delay);
    return () => window.clearTimeout(id);
  }, [state, openMs, closeMs]);

  return {
    setState,
    state,
    isMounted: state !== 'closed',
    isOpen: state === 'open' || state === 'opening',
    surfaceState: state === 'opening' ? 'open' : state,
  };
};

/** Поверхность сама хранит, открыта ли она (выпадающее меню). */
export const useDisclosure = (surface: Surface) => {
  const { setState, ...disclosure } = useDisclosureState(surface, false);
  const close = useCallback(() => setState(toClosing), [setState]);
  const toggle = useCallback(
    () => setState((current) => (current === 'open' || current === 'opening' ? 'closing' : toOpening(current))),
    [setState],
  );
  return { ...disclosure, close, toggle };
};

/** Открытием управляет родитель через `open` (панели и шторки). */
export const useControlledDisclosure = (open: boolean, surface: Surface) => {
  const { setState, ...disclosure } = useDisclosureState(surface, open);
  const [prevOpen, setPrevOpen] = useState(open);

  // Синхронизация с prop во время рендера — рекомендованный React-паттерн вместо эффекта.
  if (open !== prevOpen) {
    setPrevOpen(open);
    setState(open ? toOpening : toClosing);
  }

  return disclosure;
};
