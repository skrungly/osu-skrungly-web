<script setup lang="ts">
import { computed, toRef } from 'vue'

const props = defineProps<{
  bgImg?: string
  empty?: boolean
}>()

const bgImg = toRef(props, "bgImg")
const bgStyle = computed(() => ({ "background-image": `url('${bgImg.value}')`}))
</script>

<template>
  <div class="summary" :class="{ 'summary--empty': empty, 'summary--background': bgImg }" :style="bgStyle">
    <slot></slot>
  </div>
</template>

<style lang="scss" scoped>
.summary {
  white-space: nowrap;
  padding: 0.5rem;
  height: 4rem;
  border-radius: var(--border-radius);
}

.summary--background {
  background-color: hsla(0, 0%, 0%, 70%);
  background-size: cover;
  background-blend-mode: darken;

  box-shadow: var(--shadow-small);
  text-shadow:
    0px 0px 2px hsl(0, 0%, 15%),
    0px 1px 4px hsl(0, 0%, 15%);

  transition: background-color 0.2s;
}

.summary:hover:not(.summary--empty):not(.summary--background) {
  background-color: hsla(0, 0%, 100%, 1%);
}

.summary--background:hover {
  background-color: hsla(0, 0%, 0%, 65%);
}

@media screen and (max-width: 35em) {
  .summary {
    height: 2.5rem;
    padding: 0.25rem;
  }
}
</style>
