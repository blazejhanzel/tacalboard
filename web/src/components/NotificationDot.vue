<script setup lang="ts">
import type { PropType } from 'vue'
import { getAccentClass, type AccentColor } from '@/composables/useAccent'

const props = defineProps({
  color: {
    type: String as PropType<AccentColor>,
    required: false,
    default: 'blue',
  },
})
</script>

<template>
  <span class="notification-dot"></span>
</template>

<style scoped>
.notification-dot {
  position: absolute;
  top: 8px;
  right: 0px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: v-bind('`var(${getAccentClass(props.color)})`');
  border: 2px solid var(--bs-body-bg, white);
}
</style>
