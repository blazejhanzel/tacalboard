import type { WorkingMode } from '@tacalboard/shared'

export const workingMode: WorkingMode =
  (window.__WORKING_MODE__ || (import.meta.env.DEV ? 'self-hosted' : 'serverless')) ?? 'serverless'
