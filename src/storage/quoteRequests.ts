export type QuoteContacts = {
  name: string;
  phone: string;
  email: string;
  city: string;
  comment: string;
};

type QuoteRequest = QuoteContacts & {
  /** Изделие, размер и цена одной строкой. */
  summary: string;
  createdAt: string;
};

const STORAGE_KEY = 'mudguard-buyer-requests-v1';
const MAX_REQUESTS = 20;

/**
 * Сохраняет заявку покупателя. Сейчас — только в его браузере: до менеджера она не доходит.
 * Отправку на сервер (почта, CRM, мессенджер) подключать здесь.
 */
export const saveQuoteRequest = (contacts: QuoteContacts, summary: string): void => {
  const request: QuoteRequest = { ...contacts, summary, createdAt: new Date().toISOString() };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as QuoteRequest[];
    localStorage.setItem(STORAGE_KEY, JSON.stringify([request, ...saved].slice(0, MAX_REQUESTS)));
  } catch {
    // Хранилище может быть недоступно (приватный режим) — форму это не блокирует.
  }
};
