<script setup lang="ts">
import { type Component, type PropType } from 'vue'
import IconCheckRoundOutline from '@/components/icons/IconCheckRoundOutline.vue'
import IconErrorOutline from '@/components/icons/IconErrorOutline.vue'
import IconExclamationMark from '@/components/icons/IconExclamationMark.vue'
import IconInfoOutline from '@/components/icons/IconInfoOutline.vue'
import { getAccentClass, type AccentColor } from '@/composables/useAccent'

const props = defineProps({
  color: {
    type: String as PropType<AccentColor>,
    required: false,
    default: 'blue',
  },
  icon: {
    type: String as PropType<'info' | 'success' | 'warning' | 'error' | null>,
    required: false,
    default: null,
  },
  dismissible: {
    type: Boolean,
    required: false,
    default: true,
  },
})

const icon = (() => {
  switch (props.icon) {
    case 'info':
      return IconInfoOutline
    case 'success':
      return IconCheckRoundOutline
    case 'warning':
      return IconExclamationMark
    case 'error':
      return IconErrorOutline
  }

  return null
})()
</script>

<template>
  <div
    class="alert d-flex align-items-center"
    :class="props.dismissible ? 'alert-dissible' : ''"
    role="alert"
  >
    <component v-if="icon" :is="icon" />
    <span class="ms-2 me-auto"><slot /></span>
    <button
      v-if="props.dismissible"
      type="button"
      class="btn-close"
      data-bs-dismiss="alert"
      aria-label="Close"
    ></button>
  </div>
</template>

<style scoped>
.alert {
  border: 1px solid v-bind('`var(${getAccentClass(props.color)})`');
  color: var(--adw-fg-color);
  background-color: color-mix(
    in srgb,
    v-bind('`var(${getAccentClass(props.color)})`'),
    transparent 50%
  );
  border-radius: var(--adw-border-radius) !important;
}
</style>
