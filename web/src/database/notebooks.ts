import { liveQuery, type Observable } from 'dexie'
import { db } from '.'
import { registerOperation } from './syncOperations'
import { type Notebook } from '@tacalboard/shared'

export function observeNotebooks(): Observable<Notebook[]> {
  return liveQuery(() => db.notebooks.orderBy('title').toArray())
}

export async function createNotebook(title: string) {
  const id = crypto.randomUUID()
  const now = new Date()
  const notebook: Notebook = {
    id,
    title,
    createdAt: now,
    modifiedAt: now,
    trashedAt: null,
  }

  await db.transaction('rw', db.notebooks, db.syncOperations, async () => {
    await db.notebooks.add(notebook)
    await registerOperation('create', 'notebook', id)
  })
}

export async function readNotebook(id: string): Promise<Notebook | undefined> {
  return await db.notebooks.get(id)
}

export async function updateNotebook(
  id: string,
  changes: Partial<Pick<Notebook, 'title' | 'trashedAt'>>,
) {
  await db.transaction('rw', db.notebooks, db.syncOperations, async () => {
    await db.notebooks.update(id, {
      ...changes,
    })
    await registerOperation('update', 'notebook', id)
  })
}

export async function deleteNotebook(id: string) {
  await db.transaction('rw', db.notebooks, db.syncOperations, async () => {
    await db.notebooks.delete(id)
    await registerOperation('delete', 'notebook', id)
  })
}
