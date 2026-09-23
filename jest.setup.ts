import '@testing-library/jest-dom';

if (!window.crypto?.randomUUID) {
  Object.defineProperty(window, 'crypto', {
    value: { randomUUID: () => Math.random().toString(36).slice(2) },
  });
}
