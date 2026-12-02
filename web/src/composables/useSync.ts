import { readonly, ref, watch } from 'vue'
import type { Table } from 'dexie'
import { i18n } from '@/i18n'
import { db } from '@/database'
import { SyncRequestSchema } from '@tacalboard/shared'
import type { Entity, Note, SyncOperation, SyncRequest } from '@tacalboard/shared'
import { syncCursor } from './useAppStates'
import { useBanner } from './useBanner'
import { workingMode } from '@/workingMode'

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error' | 'offline'

const t = i18n.global.t
const { setBanner, dismissBanner } = useBanner()

const syncStatus = ref<SyncStatus>('idle')

let syncInterval: ReturnType<typeof setInterval> | null = null
let banner: string | null = null

function setStatus(status: SyncStatus) {
  if (status === syncStatus.value) {
    return
  }

  if (status === 'success') {
    if (banner) {
      dismissBanner(banner)
      banner = null
    }
  } else if (status === 'error') {
    isOnline().then((status) => {
      if (!status) setStatus('offline')
    })
  } else if (status === 'offline' && workingMode !== 'serverless') {
    banner ??= setBanner(t('sync.workingInOfflineMode'))
  }

  syncStatus.value = status
}

async function sync() {
  if (syncStatus.value === 'syncing') {
    // If sync operation is pending, don't force syncing again
    return
  }

  setStatus('syncing')

  try {
    const request = await prepareRequest()
    const response = await sendRequest(request)

    if (!response.ok) {
      setStatus('error')
      return
    }

    // Remove pending syncOperations which were send to server and then proceed response
    await db.syncOperations.bulkDelete(request.operations?.map((op) => op.id!) ?? [])
    await proceedResponse(response)

    setStatus('success')
  } catch (error) {
    setStatus('error')
    throw error
  }
}

async function prepareRequest(): Promise<SyncRequest> {
  const request: SyncRequest = {
    operations: await db.syncOperations.toArray(),
    notes: [],
    syncCursor: syncCursor.state.value,
  }

  for (const operation of request.operations ?? []) {
    if (operation.operation === 'create' || operation.operation === 'update') {
      switch (operation.entityType) {
        case 'note': {
          const note = await db.notes.get(operation.entityId)
          if (note) request.notes!.push(note)
          continue
        }
      }
    }
  }

  return SyncRequestSchema.parse(request)
}

async function sendRequest(body: SyncRequest): Promise<Response> {
  const response = await fetch('/api/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  return response
}

async function proceedResponse(response: Response): Promise<void> {
  const rawData: unknown = await response.json()
  const data: SyncRequest = SyncRequestSchema.parse(rawData)

  await db.transaction('rw', db.notes, db.appStates, db.syncOperations, async () => {
    if (data.operations) {
      await proceedIncomingOperations(data)
    }

    syncCursor.set(data.syncCursor)
  })
}

async function proceedIncomingOperations(request: SyncRequest): Promise<void> {
  const notesById = new Map<string, Note>(request.notes?.map((note) => [note.id, note]) ?? [])

  for (const operation of request.operations!) {
    const entity = (() => {
      switch (operation.entityType) {
        case 'note':
          return notesById.get(operation.entityId)
      }
    })()

    if (operation.operation === 'delete') {
      if (await hasNewerChanges(operation)) {
        await registerEntityAsNewlyCreated(
          operation.entityType,
          operation.entityId,
          crypto.randomUUID(),
        )
      } else {
        await registerDeleteOperation(operation)
      }
    } else {
      if (!entity) {
        continue
      }

      if (operation.operation === 'update' && (await hasNewerChanges(operation))) {
        // If server has newest version, convert update operation to create operation
        const newId = crypto.randomUUID()
        operation.operation = 'create'
        operation.entityId = newId
        entity.id = newId
      }

      // operation.operation === 'create' || operation.operation === 'update'
      await registerCreateUpdateOperation(operation.entityType, entity)
    }
  }
}

async function hasNewerChanges(operation: SyncOperation): Promise<boolean> {
  return (
    (await db.syncOperations
      .where('[entityType+entityId]')
      .equals([operation.entityType, operation.entityId])
      .count()) > 0
  )
}

async function registerEntityAsNewlyCreated(
  entityType: SyncOperation['entityType'],
  oldEntityId: string,
  newEntityId: string,
): Promise<void> {
  const tableName = `${entityType}s`
  const entityTable = db.table(tableName)
  const entity = await entityTable.get(oldEntityId)

  if (!entity) {
    throw new Error(`Entity not found: ${entityType} with id ${oldEntityId}`)
  }

  // Zmień ID encji
  await entityTable.delete(oldEntityId)
  await entityTable.put({
    ...entity,
    id: newEntityId,
  })

  await db.syncOperations
    .where('[entityType+entityId]')
    .equals([entityType, oldEntityId])
    .modify({ entityId: newEntityId, operation: 'create' })
}

async function registerCreateUpdateOperation<T extends Entity>(
  entityType: SyncOperation['entityType'],
  entity: T,
): Promise<void> {
  const table = db.table(`${entityType}s`) as Table<T, string>
  await table.put(entity)
}

async function registerDeleteOperation(operation: SyncOperation) {
  const tableName = `${operation.entityType}s`
  const entityTable = db.table(tableName)
  await entityTable.delete(operation.entityId)
}

async function isOnline(): Promise<boolean> {
  try {
    const response = await fetch('/api/status', {
      signal: AbortSignal.timeout(5_000),
    })
    return response.ok
  } catch {
    return false
  }
}

function handleVisibilityChange() {
  if (document.visibilityState === 'hidden') {
    if (syncInterval) {
      clearInterval(syncInterval)
      syncInterval = null
    }

    sync()
    return
  }

  sync().finally(scheduleSync)
}

function initializeSync() {
  setStatus('idle')

  document.addEventListener('visibilitychange', handleVisibilityChange)

  isOnline().then((status) => {
    if (!status) {
      setStatus('offline')
    }

    sync().finally(scheduleSync)
  })
}

function scheduleSync(delay = 60_000) {
  if (syncInterval) {
    clearInterval(syncInterval)
    syncInterval = null
  }

  syncInterval = setInterval(() => {
    sync().finally(scheduleSync)
  }, delay)
}

export function useSync() {
  return {
    syncStatus: readonly(syncStatus),
    sync,
    initializeSync,
    scheduleSync,
  }
}
