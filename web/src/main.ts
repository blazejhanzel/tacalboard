import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'
import { i18n } from './i18n'
import { useTheme } from '@/composables/useTheme.ts'
import { useTrash } from '@/composables/useTrash.ts'
import { useSync } from '@/composables/useSync.ts'
import { initializeConfig } from './workingMode.ts'

import '@/assets/theme.scss'
import 'bootstrap-icons/font/bootstrap-icons.css'

import 'bootstrap/dist/js/bootstrap.bundle.min.js'

import App from './App.vue'
import router from './router.ts'
import { useBackup } from './composables/useBackup.ts'

registerSW({
  onNeedRefresh() {
    console.log('New content available')
  },
  onOfflineReady() {
    console.log('App ready to work offline')
  },
})

const app = createApp(App)

app.use(router)
app.use(i18n)

const theme = useTheme()
theme.handleSystemThemeChange()

await initializeConfig()

app.mount('#app')

const backup = useBackup()
await backup.initializeBackup()

const trash = useTrash()
await trash.initializeTrash()

const sync = useSync()
sync.initializeSync()
