import { ref, type Component } from 'vue'

export interface HeaderAction {
  id: string
  label?: string
  icon?: Component
  onClick: () => void
}

const headerActions = ref<HeaderAction[]>([])

function registerAction(action: HeaderAction): string {
  if (!action.label && !action.icon) {
    throw Error('Header action must have either label or icon')
  }

  if (!action.id) {
    throw Error('Header action must have an id')
  }

  const index = headerActions.value.findIndex((existing_action) => existing_action.id === action.id)
  if (index !== -1) {
    headerActions.value[index] = action
  } else {
    headerActions.value.push(action)
  }

  return action.id
}

function unregisterAction(id: string) {
  const index = headerActions.value.findIndex((action) => action.id === id)
  if (index !== -1) {
    headerActions.value.splice(index, 1)
  }
}

function clearActions() {
  headerActions.value = []
}

export function useHeader() {
  return {
    headerActions,
    registerAction,
    unregisterAction,
    clearActions,
  }
}
