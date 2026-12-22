import { useState } from 'react';

export type MobileSheet = 'profiles' | 'params' | 'calc';

/** Какие вспомогательные поверхности каркаса сейчас открыты. */
export const useAppShell = () => {
  const [mobileSheet, setMobileSheet] = useState<MobileSheet | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  return {
    mobileSheet,
    openMobileSheet: (sheet: MobileSheet) => setMobileSheet(sheet),
    toggleMobileSheet: (sheet: MobileSheet) => setMobileSheet((current) => (current === sheet ? null : sheet)),
    closeMobileSheet: () => setMobileSheet(null),
    isHelpOpen,
    openHelp: () => setIsHelpOpen(true),
    closeHelp: () => setIsHelpOpen(false),
  };
};

export type AppShellState = ReturnType<typeof useAppShell>;
