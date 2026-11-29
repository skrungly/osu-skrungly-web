<script setup lang="ts">
import { Transition } from "vue"

const modalOpen = defineModel<boolean>("open")
</script>

<template>
  <Transition name="modal">
    <div v-if="modalOpen" class="modal-backdrop" @click="modalOpen = false">
      <div @click.stop>
        <slot></slot>
      </div>
    </div>
  </Transition>
</template>

<style lang="scss" scoped>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: calc(100vw - 2 * var(--section-padding));
  height: calc(100vh - 2 * var(--section-padding));
  background-color: #00000040;
  backdrop-filter: blur(16px);

  opacity: 100%;
  visibility: visible;

  display: flex;
  flex-flow: column;
  justify-content: start;
  align-items: center;
  gap: var(--section-margin);
  overflow: auto;
  padding: var(--section-padding);
  border: none;
  color: var(--text-colour-primary);

  transition:
    visibility 0.25s,
    opacity 0.25s;
}

.modal-enter-from, .modal-leave-to {
  opacity: 0;
}

.modal-enter-active, .modal-leave-active {
  transition: opacity 0.2s ease;
}

</style>
