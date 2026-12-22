import type { Page } from '@playwright/test';
import type { FeatureContext } from '../../src/data/models/types';

export async function openSampleBook(page: Page) {
  await page.goto('/');
  await page.evaluate(async () => {
    const path = '/src/app/bootstrap.ts';
    const { context }: { context: FeatureContext } = await import(path);
    context.setState({
      session: { isAuthenticated: true },
      classes: {
        activeNotebookId: 'sample',
        notebooks: [{ fileId: 'sample', name: 'Örnek Kurs', canEdit: true, ownedByMe: true }],
        groups: [{
          yoklamaId: 'a', sheetId: 1, name: '8-A', sessionColumns: [{ '1': '+' }],
          students: [{ studentNo: '1', fullName: 'Ada', status: 'aktif' }]
        }]
      },
      history: {
        records: [{
          id: '1', listId: 'a', listName: '8-A', takenAt: new Date().toISOString(), takenByName: '',
          entries: [{ studentId: '1', firstName: 'Ada', lastName: '', status: 'absent' }]
        }]
      }
    });
    document.getElementById('loginView')?.classList.add('hidden');
    document.getElementById('appView')?.classList.remove('hidden');
    await context.refresh();
  });
}
