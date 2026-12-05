import { useNotes } from '@/composables/useNotes'

const TRASH_RETENTION_PERIOD = 30 * 24 * 60 * 60 * 1000 // 30 days

const { notes, deleteNote } = useNotes()

async function initializeTrash() {
  const now = Date.now()

  const expiredNotes = notes.value.filter(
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
