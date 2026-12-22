import { loadPlusTestAccess } from './plus-test';
import { makeDemoBook } from './demo-book';

// Isolate the store before bootstrap can read a remembered account or a pending save.
const memory = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => memory.set(key, value),
    removeItem: (key: string) => memory.delete(key)
  }
});

await loadPlusTestAccess();
const { initApp } = await import('./bootstrap');
initApp(app => {
  app.setState(makeDemoBook());
  document.getElementById('loginView')?.classList.add('hidden');
  document.getElementById('appView')?.classList.remove('hidden');
  void app.refresh();
});
