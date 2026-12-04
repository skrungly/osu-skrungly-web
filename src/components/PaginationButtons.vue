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
      class="button"
      @click="() => page = Math.max(1, page - 1)"
      :class="{ 'hidden': page == 1, 'loading': loading }"
    >
      &laquo; prev
    </button>

    <span class="text--highlight">{{ page }}</span>

    <button
      class="button"
      @click="() => page = finalPage ? Math.min(finalPage, page + 1) : page + 1"
      :class="{ 'hidden': page == finalPage, 'loading': loading }"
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
</style>
