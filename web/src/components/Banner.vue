<script setup lang="ts">
import { computed } from 'vue'
import { useBanner } from '@/composables/useBanner'

const banner = useBanner().banner

const typeClass = computed(() => {
  switch (banner.value?.type) {
    case 'basic':
      return 'alert-secondary'
    case 'info':
      return 'alert-info'
    case 'success':
      return 'alert-success'
    case 'warning':
      return 'alert-warning'
    case 'error':
      return 'alert-danger'
  }

  throw Error('Invalid banner type')
})
</script>

<template>
  <div v-if="banner" class="alert d-flex align-items-center" :class="typeClass" role="alert">
    <span class="alert-message ms-2 me-2">{{ banner?.message ?? 'null' }}</span>
    <button
      v-if="banner?.callback"
      class="btn ms-auto me-2"
      type="button"
      @click="banner.callback.func"
    >
      <span>{{ banner.callback.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.alert {
  height: var(--tcb-header-height);
  color: var(--adw-headerbar-fg-color);
  font-weight: bold;
  --bs-alert-padding-x: 0;
  --bs-alert-padding-y: 0;
  --bs-alert-margin-bottom: 0;
  --bs-alert-border: 0 solid var(--bs-alert-border-color);
  --bs-alert-border-radius: 0;

  .alert-message {
    width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    text-align: center;
  }

  &:has(button) .alert-message {
    text-align: left;
  }
}

[data-custom-theme='light'] {
  .alert-secondary {
    --bs-alert-bg: var(--adw-light-3);
  }

  .alert-info {
    --bs-alert-bg: var(--adw-blue-1);
  }

  .alert-success {
    --bs-alert-bg: var(--adw-green-1);
  }

  .alert-warning {
    --bs-alert-bg: var(--adw-yellow-1);
  }

  .alert-danger {
    --bs-alert-bg: var(--adw-red-1);
  }
}

[data-custom-theme='dark'] {
  .alert-secondary {
    --bs-alert-bg: color-mix(in srgb, var(--adw-light-5), var(--adw-window-bg-color) 60%);
  }

  .alert-info {
    --bs-alert-bg: color-mix(in srgb, var(--adw-blue-5), var(--adw-window-bg-color) 60%);
  }

  .alert-success {
    --bs-alert-bg: color-mix(in srgb, var(--adw-green-5), var(--adw-window-bg-color) 60%);
  }

  .alert-warning {
    --bs-alert-bg: color-mix(in srgb, var(--adw-yellow-5), var(--adw-window-bg-color) 60%);
  }

  .alert-danger {
    --bs-alert-bg: color-mix(in srgb, var(--adw-red-5), var(--adw-window-bg-color) 60%);
  }
}

.btn {
  font-weight: bold;
  color: white;
  white-space: nowrap;
  --bs-btn-bg: color-mix(in srgb, transparent, var(--tcb-overlay-color) 6%);
  --tcb-overlay-raised: color-mix(in srgb, transparent, var(--tcb-overlay-color) 8%);
  --tcb-overlay-hover: color-mix(in srgb, transparent, var(--tcb-overlay-color) 10%);
  --tcb-overlay-active: color-mix(in srgb, transparent, var(--tcb-overlay-color) 14%);
}
</style>
