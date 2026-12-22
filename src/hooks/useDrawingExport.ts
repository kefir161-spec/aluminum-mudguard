import { useEffect, useRef, useState } from 'react';
import { useToast } from '../components/ui/useToast';
import type { AnyProjectConfig } from '../domain/types';
import { isAluminumConfig } from '../domain/types';
import { exportDrawing, type DrawingFormat } from '../export/drawingExport';

export type ExportStatus = { text: string; tone: 'success' | 'error' };

const STATUS_TIMEOUT_MS = 4000;

/** Выгрузка чертежа в PDF/PNG с защитой от повторного запуска и сообщением о результате. */
export const useDrawingExport = (config: AnyProjectConfig) => {
  const { showToast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<ExportStatus>();
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!status) return undefined;
    const timer = window.setTimeout(() => setStatus(undefined), STATUS_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  const reportError = (message: string) => {
    setStatus({ text: message, tone: 'error' });
    showToast(message, 'error');
  };

  const runExport = async (format: DrawingFormat) => {
    if (inFlightRef.current) return;
    if (isAluminumConfig(config) && config.strips.length === 0) {
      reportError('Добавьте профили перед выгрузкой чертежа.');
      return;
    }
    inFlightRef.current = true;
    setIsExporting(true);
    setStatus(undefined);
    try {
      await exportDrawing(config.projectName, format);
      const message = `${format.toUpperCase()} сохранён`;
      setStatus({ text: `${message}.`, tone: 'success' });
      showToast(message, 'success');
    } catch (error) {
      reportError(error instanceof Error ? error.message : 'Ошибка экспорта.');
    } finally {
      inFlightRef.current = false;
      setIsExporting(false);
    }
  };

  return { isExporting, status, runExport };
};
