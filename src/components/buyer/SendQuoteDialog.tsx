import { useEffect, useId, useState } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { Button } from '../ui/Button';

export type QuoteFormValues = {
  name: string;
  phone: string;
  email: string;
  city: string;
  comment: string;
};

type Props = {
  open: boolean;
  summary: string;
  onClose: () => void;
  onSubmitted: () => void;
};

const emptyForm: QuoteFormValues = {
  name: '',
  phone: '',
  email: '',
  city: '',
  comment: '',
};

const REQUESTS_KEY = 'mudguard-buyer-requests-v1';

export const SendQuoteDialog = ({ open, summary, onClose, onSubmitted }: Props) => {
  const titleId = useId();
  const trapRef = useFocusTrap(open);
  const [form, setForm] = useState<QuoteFormValues>(emptyForm);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!open) return undefined;
    setError(undefined);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const update = (key: keyof QuoteFormValues, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      setError('Укажите имя, телефон и email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Проверьте адрес email.');
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      comment: form.comment.trim(),
      summary,
      createdAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(REQUESTS_KEY);
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      localStorage.setItem(REQUESTS_KEY, JSON.stringify([payload, ...list].slice(0, 20)));
    } catch {
      // localStorage может быть недоступен — форма всё равно подтверждается.
    }

    setForm(emptyForm);
    onSubmitted();
  };

  return (
    <div className="ui-dialog" role="presentation">
      <div className="ui-dialog__backdrop" onClick={onClose} />
      <div
        ref={trapRef}
        className="ui-dialog__panel send-quote"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <h2 id={titleId} className="ui-dialog__title">
          Оставить контакты
        </h2>
        <p className="field-hint">Контакты сохраняются в этом браузере. Отправка менеджеру пока не подключена.</p>

        <label className="ui-field-label" htmlFor="quote-name">
          Имя
        </label>
        <input
          id="quote-name"
          className="ui-input"
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
          autoComplete="name"
        />

        <label className="ui-field-label" htmlFor="quote-phone">
          Телефон
        </label>
        <input
          id="quote-phone"
          className="ui-input"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
          autoComplete="tel"
        />

        <label className="ui-field-label" htmlFor="quote-email">
          Email
        </label>
        <input
          id="quote-email"
          className="ui-input"
          type="email"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          autoComplete="email"
        />

        <label className="ui-field-label" htmlFor="quote-city">
          Город <span className="field-hint">необязательно</span>
        </label>
        <input
          id="quote-city"
          className="ui-input"
          value={form.city}
          onChange={(event) => update('city', event.target.value)}
          autoComplete="address-level2"
        />

        <label className="ui-field-label" htmlFor="quote-comment">
          Комментарий <span className="field-hint">необязательно</span>
        </label>
        <textarea
          id="quote-comment"
          className="ui-textarea"
          rows={3}
          value={form.comment}
          onChange={(event) => update('comment', event.target.value)}
        />

        {error && (
          <p className="field-hint field-hint--warning" role="alert">
            {error}
          </p>
        )}

        <div className="ui-dialog__actions">
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
          <Button variant="primary" onClick={submit}>
            Сохранить контакты
          </Button>
        </div>
      </div>
    </div>
  );
};
