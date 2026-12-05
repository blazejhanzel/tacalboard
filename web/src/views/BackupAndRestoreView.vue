<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useBackup } from '@/composables/useBackup'
import { useToast } from '@/composables/useToast'
import { lastBackup } from '@/composables/useAppStates'
import Alert from '@/components/Alert.vue'
import { computed } from 'vue'

const { t } = useI18n()
const database = useBackup()
const { showToast, dismissToast } = useToast()

let lastToastId: string | null = null

async function importDatabaseFile() {
  if (lastToastId) {
    dismissToast(lastToastId)
  }

  const status = (await database.upload()) ? 'success' : 'error'
  lastToastId = showToast(t('backupAndRestore.importAlerts.' + status), status)
}

const daysSinceBackup = computed(() => {
  return lastBackup.state.value
    ? Math.floor((Date.now() - lastBackup.state.value.getTime()) / (1000 * 60 * 60 * 24))
    : -1
})
</script>

<template>
  <div class="container mt-2">
    <Alert v-if="database.backupReminderActive.value" color="yellow" :dismissible="false">
      <i18n-t v-if="daysSinceBackup > 0" keypath="backupAndRestore.backupReminderAlert" tag="span">
        <template #days>
          <strong>
            {{ daysSinceBackup }}
            {{ $t('common.daysAgo', daysSinceBackup) }}
          </strong>
        </template>
      </i18n-t>
      <template v-else>{{ t('backupAndRestore.backupNeverDoneAlert') }}</template>
    </Alert>
    <h6>{{ t('backupAndRestore.backupHeader') }}</h6>
    <p class="text-body-secondary">{{ t('backupAndRestore.backupHint') }}</p>
    <ul class="list-group">
      <button class="list-group-item" @click="database.download">
        {{ t('backupAndRestore.backupButton') }}
      </button>
    </ul>
    <h6>{{ t('backupAndRestore.restoreHeader') }}</h6>
    <p class="text-body-secondary">{{ t('backupAndRestore.restoreHint') }}</p>
    <ul class="list-group">
      <label class="list-group-item form-check-label" for="radioTypeReplace">
        <span class="form-check">
          <input
            class="form-check-input"
            type="radio"
            name="radioType"
            id="radioTypeReplace"
            value="replace"
            v-model="database.importMode.value"
          />
          <span>{{ t('backupAndRestore.importTypes.replace') }}</span>
        </span>
      </label>
      <label class="list-group-item form-check-label" for="radioTypeAppend">
        <span class="form-check">
          <input
            class="form-check-input"
            type="radio"
            name="radioType"
            id="radioTypeAppend"
            value="append"
            v-model="database.importMode.value"
          />
          <label class="form-check-label" for="radioTypeAppend">
            {{ t('backupAndRestore.importTypes.append') }}
          </label>
        </span>
      </label>
    </ul>
    <p class="text-body-secondary">{{ t('backupAndRestore.importHint') }}</p>
    <ul class="list-group">
      <li class="list-group-item">
        <label for="importedFile" class="w-100">
          {{ database.importFile.value?.name ?? t('common.selectFile') }}
        </label>
        <input
          type="file"
          id="importedFile"
          accept=".json,application/json"
          class="visually-hidden"
          @change="
            database.importFile.value = ($event.target as HTMLInputElement).files?.[0] ?? null
          "
        />
      </li>
    </ul>
    <ul class="list-group">
      <button
        class="list-group-item"
        type="button"
        id="importFileButton"
        :disabled="!database.importFile.value || !database.importMode.value"
        @click="importDatabaseFile"
      >
        {{ t('common.import') }}
      </button>
    </ul>
  </div>
</template>

<style scoped>
h6 {
  margin-top: 1rem;
  margin-bottom: 0.35rem;
}

button {
  align-items: center;
  justify-content: center;
}
</style>
