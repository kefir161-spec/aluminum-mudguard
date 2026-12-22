export type UiMode = 'manager' | 'buyer';

/** Упрощённая версия живёт на `/buy` (с учётом BASE_URL GitHub Pages). */
export const resolveUiMode = (
  pathname = typeof window === 'undefined' ? '/' : window.location.pathname,
  baseUrl = import.meta.env.BASE_URL,
): UiMode => {
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const relative =
    base && normalizedPath.startsWith(base)
      ? normalizedPath.slice(base.length) || '/'
      : normalizedPath;
  return relative === '/buy' || relative.startsWith('/buy/') ? 'buyer' : 'manager';
};

export const isBuyerMode = (): boolean => resolveUiMode() === 'buyer';
