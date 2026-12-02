import type { WorkingMode } from '@tacalboard/shared'

const STORAGE_KEY = 'tacalboard:workingMode'

export let workingMode: WorkingMode = 'serverless'

function isWorkingMode(value: unknown): value is WorkingMode {
  return value === 'self-hosted' || value === 'serverless'
}

function readCachedMode(): WorkingMode | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isWorkingMode(value) ? value : null
  } catch {
    return null
  }
}

function saveCachedMode(value: WorkingMode) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {}
}

async function verifyConfig(): Promise<boolean> {
  try {
    const response = await fetch('/api/status', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })

    if (!response.ok) return false

    const status: unknown = await response.json()

    if (
      !status ||
      typeof status !== 'object' ||
      !('workingMode' in status) ||
      !isWorkingMode(status.workingMode)
    ) {
      return false
    }

    workingMode = status.workingMode
    saveCachedMode(workingMode)

    return true
  } catch {
    return false
  }
}

export async function initializeConfig() {
  const cachedMode = readCachedMode()

  if (cachedMode !== null) {
    workingMode = cachedMode
    void verifyConfig()
    return
  }

  await verifyConfig()
}
