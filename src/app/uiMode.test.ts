import { describe, expect, it } from 'vitest';
import { resolveUiMode } from './uiMode';

describe('resolveUiMode', () => {
  it('detects buyer path locally and on Pages base', () => {
    expect(resolveUiMode('/buy', '/')).toBe('buyer');
    expect(resolveUiMode('/buy/', '/')).toBe('buyer');
    expect(resolveUiMode('/aluminum-mudguard/buy', '/aluminum-mudguard/')).toBe('buyer');
    expect(resolveUiMode('/', '/')).toBe('manager');
    expect(resolveUiMode('/aluminum-mudguard/', '/aluminum-mudguard/')).toBe('manager');
  });
});
