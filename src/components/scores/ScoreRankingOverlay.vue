<script setup lang="ts">
const props = defineProps<{ rank: number }>()
</script>

<template>
  <div class="ranking-overlay">#{{ rank }}</div>
</template>

<style lang="scss" scoped>
.ranking-overlay {
  display: flex;
  justify-content: center;
  align-items: center;

  color: var(--text-colour-primary);
  background-color: hsla(0, 0%, 0%, 40%);

  font-size: 1.1rem;
  font-weight: bold;

  opacity: 0;
  transition: opacity 0.25s;
  pointer-events: none;
}

.ranking-overlay:hover {
  opacity: 1;
}

@media screen and (max-width: 35em) {
  .ranking-overlay {
    font-size: 1rem;
  }
}
</style>
