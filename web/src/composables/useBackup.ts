import { ref } from 'vue'
import { db } from '@/database'
import { registerOperation } from '@/database/syncOperations'
import { BackupFileSchema, type BackupFile } from '@/schemas/backupFile'
import { useNotes } from './useNotes'
import { lastBackup } from './useAppStates'
import type { Note } from '@tacalboard/shared'
import { workingMode } from '@/workingMode'

const { observeNotes, notes } = useNotes()

const BACKUP_REMINDER_INTERVAL = 7 * 24 * 60 * 60 * 1000 // 7 days

const importMode = ref<'replace' | 'append' | null>(null)
const importFile = ref<File | null>(null)
const backupReminderActive = ref<boolean>(false)

function download() {
  const data: BackupFile = {
    notes: notes.value,
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const date = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)

  a.href = url
  a.download = `tacalboard-${date}.json`
  a.click()

  backupReminderActive.value = false
  lastBackup.set(new Date())

  URL.revokeObjectURL(url)
}

async function upload(): Promise<boolean> {
  const { deleteAllNotes } = useNotes()

  if (!importFile.value || !importMode.value) return false

  try {
    const json: unknown = JSON.parse(await importFile.value.text())
    const data: BackupFile = BackupFileSchema.parse(json)

    await db.transaction('rw', db.notes, db.syncOperations, db.appStates, async () => {
      if (importMode.value === 'replace') {
        deleteAllNotes()
      }

      for (const note of data.notes) {
        const noteToPut = note

        if (importMode.value === 'append') {
          noteToPut.id = crypto.randomUUID()
        }

        // TODO: Should be changes to use notes.ts crud operations
        await db.notes.put(noteToPut)
        await registerOperation('update', 'note', noteToPut.id)
      }
    })
  } catch (error) {
    console.log(error)
    throw error
  }

  return true
}

async function checkBackupReminder(): Promise<void> {
  if (workingMode !== 'serverless') return

  const notes = await new Promise<Note[]>((resolve) => {
    const subscription = observeNotes().subscribe({
      next: (value) => {
        resolve(value)
        subscription.unsubscribe()
      },
    })
  })

  const lastBackupAt = lastBackup.state.value
  const neverBackedUp = !lastBackupAt && notes.length >= 10 // If more than 9 notes are in database, display recommendation
  const backupExpired =
    lastBackupAt !== null && Date.now() - lastBackupAt.getTime() >= BACKUP_REMINDER_INTERVAL

  backupReminderActive.value = neverBackedUp || backupExpired
}

async function initializeBackup(): Promise<void> {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkBackupReminder()
    }
  })

  await checkBackupReminder()
}

export function useBackup() {
  return {
    download,
    upload,
    initializeBackup,
    importMode,
    importFile,
    backupReminderActive,
  }
}
