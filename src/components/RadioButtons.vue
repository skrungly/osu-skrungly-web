<script setup lang="ts" generic="T">
import { ref, toRef } from "vue"

const props = defineProps<{
  options: Record<string, T>
  disabled?: string[]
  default?: string
}>()

const disabled = toRef(props, "disabled")

const model = defineModel<T | undefined>()
const chosenOption = ref(props.default)

function select(name: string) {
  if (disabled.value?.includes(name)) {
    return
  }

  chosenOption.value = name
  model.value = props.options[chosenOption.value]
}
</script>

<template>
  <div class="radio-group">
    <div
      v-for="(value, name) in options"
      @click="() => select(name)"
      class="button radio-group__button"
      :class="{ 'disabled': disabled?.includes(name) }"
    >
      <input type="radio"/>
      <label :class="{ 'text--highlight': model == value }">
        {{ name }}
      </label>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.radio-group {
  display: flex;
  flex-flow: row;
}

.radio-group__button {
  padding: 0.5rem;
  user-select: none;
}

.radio-group__button:not(.disabled),
.radio-group__button:not(.disabled) label {
  cursor: pointer;
}

.radio-group__button input {
  position: absolute;
  opacity: 0;
  width: 0;
}

.radio-group__button.disabled label {
  cursor: inherit;
}
</style>
