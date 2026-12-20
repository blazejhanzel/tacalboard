<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Banner from '@/components/Banner.vue'
import IconCloudDisabled from '@/components/icons/IconCloudDisabled.vue'
import IconCloudFilled from '@/components/icons/IconCloudFilled.vue'
import IconDockLeft from '@/components/icons/IconDockLeft.vue'
import IconGoPrevious from '@/components/icons/IconGoPrevious.vue'
import IconOpenMenu from '@/components/icons/IconOpenMenu.vue'
import IconUpdate from '@/components/icons/IconUpdate.vue'
import { useSync } from '@/composables/useSync'
import { workingMode } from '@/workingMode'
import IconCloudOutlineThick from './icons/IconCloudOutlineThick.vue'
import Badge from './Badge.vue'
import NotificationDot from './NotificationDot.vue'
import { useBackup } from '@/composables/useBackup'
import { useHeader } from '@/composables/useHeader'

const appMetadata = __APP_METADATA__
const backup = useBackup()
const { headerActions } = useHeader()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const sync = useSync()

defineProps<{
  isScrolled: boolean
}>()

const title = computed(() => (route.meta.title ? t(route.meta.title as string) : 'Tacalboard'))
const hasSidebar = computed(() => route.meta.sidebar ?? false)
const showBackButton = computed(() => route.meta.navigationBack ?? false)
const showSyncStatus = computed(() => route.meta.showSyncStatus ?? true)
const showAppMenu = computed(() => route.meta.showAppMenu ?? true)

function goBack() {
  router.back()
}
</script>

<template>
  <header class="navbar navbar-expand-lg p-0" :class="{ 'is-scrolled': isScrolled }">
    <div class="container-fluid p-0">
      <div class="row w-100 p-2 m-0 align-items-center" id="header">
        <div class="col-2 p-0 d-flex gap-2">
          <button v-if="hasSidebar" class="btn">
            <IconDockLeft />
          </button>
          <button v-if="showBackButton" class="btn" @click="goBack">
            <IconGoPrevious />
          </button>
          <button
            v-for="action in headerActions"
            :key="action.id"
            class="btn"
            @click="action.onClick"
          >
            <component v-if="action.icon" :is="action.icon" />
            <span v-if="action.label">{{ action.label }}</span>
          </button>
        </div>
        <div class="col-8 p-0 text-center">
          <a class="navbar-brand me-auto">{{ title }}</a>
        </div>
        <div class="col-2 p-0 d-flex gap-2 justify-content-end">
          <button
            v-if="showSyncStatus && workingMode !== 'serverless'"
            class="btn"
            :disabled="appMetadata.productionBuild"
            @click="sync.sync"
          >
            <IconCloudOutlineThick v-if="sync.syncStatus.value === 'idle'" />
            <IconUpdate v-else-if="sync.syncStatus.value === 'syncing'" />
            <IconCloudFilled v-else-if="sync.syncStatus.value === 'success'" />
            <IconCloudDisabled
              v-else-if="sync.syncStatus.value === 'error' || sync.syncStatus.value === 'offline'"
            />
          </button>
          <div v-if="showAppMenu" class="dropdown-center">
            <button
              class="btn"
              data-bs-toggle="dropdown"
              data-bs-display="static"
              aria-expanded="false"
            >
              <IconOpenMenu />
              <NotificationDot v-if="backup.backupReminderActive.value" color="yellow" />
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <RouterLink
                  :to="'/backup-and-restore'"
                  class="dropdown-item w-100"
                  type="button"
                  aria-expanded="false"
                >
                  <span>{{ t('app.backupAndRestore') }}</span>
                  <Badge
                    v-if="backup.backupReminderActive.value"
                    color="yellow"
                    :content="t('common.recommended')"
                  />
                </RouterLink>
              </li>
              <li>
                <RouterLink
                  :to="'/settings'"
                  class="dropdown-item w-100"
                  type="button"
                  aria-expanded="false"
                >
                  <span>{{ t('app.settings') }}</span>
                </RouterLink>
              </li>
              <li><hr class="dropdown-divider m-2" /></li>
              <li>
                <button
                  class="dropdown-item d-flex gap-2 align-items-center w-100"
                  type="button"
                  disabled
                >
                  <span>Wersja: {{ appMetadata.versionString }}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div class="row w-100 m-0 align-items-center">
        <Banner />
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  font-weight: bold;
  background-color: var(--adw-window-bg-color);
  z-index: 1050;
}

.navbar.is-scrolled {
  box-shadow:
    0 1px 2px rgb(0 0 0 / 12%),
    0 2px 4px rgb(0 0 0 / 6%);
}

.navbar-brand {
  color: var(--adw-headerbar-fg-color);
}

.container-fluid {
  display: block;
}

#header {
  height: var(--tcb-header-height);
}
</style>
