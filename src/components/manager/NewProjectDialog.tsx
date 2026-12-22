import { useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { Button } from '../ui/Button';

type Props = {
  defaultName: string;
  onConfirm: (projectName: string) => void;
  onCancel: () => void;
};

export const NewProjectDialog = ({ defaultName, onConfirm, onCancel }: Props) => {
  const trapRef = useFocusTrap(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(defaultName);
  const confirm = () => onConfirm(name.trim() || defaultName);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <div className="ui-dialog" role="presentation">
      <div className="ui-dialog__backdrop" onClick={onCancel} />
      <div
        ref={trapRef}
        className="ui-dialog__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-project-title"
      >
        <h2 id="new-project-title" className="ui-dialog__title">
          Новый проект
        </h2>
        <p className="ui-dialog__text">Введите название проекта и нажмите «Создать».</p>
        <label className="ui-field-label" htmlFor="new-project-name">
          Название проекта
        </label>
        <input
          ref={inputRef}
          id="new-project-name"
          className="ui-input"
          style={{ marginBottom: 16 }}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') confirm();
          }}
        />
        <div className="ui-dialog__actions">
          <Button variant="secondary" onClick={onCancel}>
            Отмена
          </Button>
          <Button variant="primary" onClick={confirm}>
            Создать
          </Button>
        </div>
      </div>
    </div>
  );
};
