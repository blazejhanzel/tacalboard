import { useNotes } from '@/composables/useNotes'
import type { Note } from '@tacalboard/shared'

const TRASH_RETENTION_PERIOD = 30 * 24 * 60 * 60 * 1000 // 30 days

const { observeNotes, deleteNote } = useNotes()

async function initializeTrash() {
  const notes = await new Promise<Note[]>((resolve) => {
    const subscription = observeNotes().subscribe({
      next: (value) => {
        resolve(value)
        subscription.unsubscribe()
      },
    })
  })

  const now = Date.now()

  const expiredNotes = notes.filter(
    (note) => note.trashedAt != null && now - note.trashedAt.getTime() >= TRASH_RETENTION_PERIOD,
  )

  if (expiredNotes.length > 0) {
    console.log('Trash retention working in background…')
  }

  for (const note of expiredNotes) {
    await deleteNote(note.id)
  }
}

export function useTrash() {
  return {
    initializeTrash,
  }
}
