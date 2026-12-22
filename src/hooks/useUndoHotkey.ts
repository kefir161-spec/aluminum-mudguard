import { useEffect } from 'react';
import { useToast } from '../components/ui/useToast';
import { useConfiguratorStore } from '../store/configuratorStore';
import { isModalOpen, isTypingTarget } from './keyboardTargets';

/** Ctrl/Cmd+Z отменяет последнее изменение ковра. В полях ввода остаётся обычная отмена текста. */
export const useUndoHotkey = (): void => {
  const undoLastChange = useConfiguratorStore((state) => state.undoLastChange);
  const { showToast } = useToast();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.shiftKey;
      if (!isUndo || isTypingTarget(event.target) || isModalOpen()) return;
      if (!undoLastChange()) return;
      event.preventDefault();
      showToast('Отменено', 'neutral');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoLastChange, showToast]);
};
