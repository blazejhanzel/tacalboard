<script setup lang="ts">
import type { PropType } from 'vue'
import { getAccentClass, type AccentColor } from '@/composables/useAccent'

const props = defineProps({
  color: {
    type: String as PropType<AccentColor>,
    required: false,
    default: 'blue',
  },
  content: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <span class="badge mt-auto mb-auto">{{ props.content }}</span>
</template>

<style scoped>
.badge {
  border: 2px solid v-bind('`var(${getAccentClass(props.color)})`');
  color: var(--adw-fg-color);
  background-color: color-mix(
    in srgb,
    v-bind('`var(${getAccentClass(props.color)})`'),
    transparent 50%
  );
  padding: 2px;
}
</style>
