<script setup lang="ts">
import { toRef } from "vue"

const props = defineProps<{
  finalPage?: number | null
  loading?: boolean
}>()

const finalPage = toRef(props, "finalPage")

const page = defineModel<number>({ default: 1 })
</script>

<template>
  <div class="page-controls">
    <button
      class="page-button"
      @click="() => page = Math.max(1, page - 1)"
      :class="{ 'page-button--hidden': page == 1 }"
      :disabled="loading"
    >
      &laquo; prev
    </button>

    <span class="highlight-text">{{ page }}</span>

    <button
      class="page-button"
      @click="() => page = finalPage ? Math.min(finalPage, page + 1) : page + 1"
      :class="{ 'page-button--hidden': page == finalPage }"
      :disabled="loading"
    >
      next &raquo;
    </button>
  </div>
</template>

<style lang="scss" scoped>
.page-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: default;
  user-select: none;
}

.page-button {
  color: var(--text-colour-tertiary);
  cursor: pointer;
}

.page-button--hidden {
  visibility: hidden;
  pointer-events: none;
}

.page-button:disabled {
  opacity: 50%;
  cursor: wait;
}

.page-button:hover {
  color: var(--text-colour-secondary);
}
</style>
