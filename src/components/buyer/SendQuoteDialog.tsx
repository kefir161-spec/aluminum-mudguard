import { useCallback, useEffect, useId, useState } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { saveQuoteRequest, type QuoteContacts } from '../../storage/quoteRequests';
import { Button } from '../ui/Button';

type Props = {
  open: boolean;
  summary: string;
  onClose: () => void;
  onSubmitted: () => void;
};

const emptyForm: QuoteContacts = {
  name: '',
  phone: '',
  email: '',
  city: '',
  comment: '',
};

export const SendQuoteDialog = ({ open, summary, onClose, onSubmitted }: Props) => {
  const titleId = useId();
  const trapRef = useFocusTrap(open);
  const [form, setForm] = useState<QuoteContacts>(emptyForm);
  const [error, setError] = useState<string>();

  const close = useCallback(() => {
    setError(undefined);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  if (!open) return null;

  const update = (key: keyof QuoteContacts, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = () => {
    const contacts: QuoteContacts = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      comment: form.comment.trim(),
    };
    if (!contacts.name || !contacts.phone || !contacts.email) {
      setError('Укажите имя, телефон и email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacts.email)) {
      setError('Проверьте адрес email.');
      return;
    }

    saveQuoteRequest(contacts, summary);
    setError(undefined);
    setForm(emptyForm);
    onSubmitted();
  };

  return (
    <div className="ui-dialog" role="presentation">
      <div className="ui-dialog__backdrop" onClick={close} />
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
          <Button variant="secondary" onClick={close}>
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
