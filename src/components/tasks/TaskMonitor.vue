<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue"
import * as api from "@/api"
import Section from "@/components/Section.vue"

const props = defineProps<{ task: string }>()
const emit = defineEmits<{
  (e: "taskUpdate"): void
}>()

const UPDATE_INTERVAL_MS = 500
let intervalId: number | undefined

const taskState = ref<Partial<api.Task>>({})

const taskComplete = ref(false)
const taskError = ref(false)

const taskStyle = computed(() => ({
  "task--confirm": taskComplete.value,
  "task--error": taskError.value,
}))

const downloadAutomatically = ref(false)

async function updateTaskState() {
  const response = await api.get(`/tasks/${props.task}`)

  if (!response.ok) {
    taskState.value.status = `unknown error while fetching task status [${response.status}]`
    taskError.value = true
    clearInterval(intervalId)
    return
  }

  taskState.value = await response.json()

  if (taskState.value.state == "SUCCESS") {
    taskComplete.value = true
    taskState.value.status += "!"

    if (downloadAutomatically.value) {
      nextTick(document.getElementById("download")?.click)
    }

    clearInterval(intervalId)

  } else if (taskState.value.state == "FAILURE") {
    taskError.value = true
    clearInterval(intervalId)

  } else {
    downloadAutomatically.value = true
    taskState.value.status += "..."
  }
}

function startInterval() {
  updateTaskState()
  intervalId = setInterval(updateTaskState, UPDATE_INTERVAL_MS)
}

onMounted(startInterval)
onUnmounted(() => clearInterval(intervalId))
</script>

<template>
  <Section class="task" :class="taskStyle">
    <label for="progress">{{ taskState.status }}</label>
    <progress
      v-if="!taskError"
      id="progress"
      :max="taskState.total ? taskState.total : 1"
      :value="taskState.current ? taskState.current : 0"
    />

    <span v-if="!taskError" class="task__info">
      <span v-if="taskComplete">
        your download is ready
      </span>
      <span v-else-if="downloadAutomatically">
        your download will start automatically
      </span>
      <span v-else>
        your download will be ready soon
      </span>
    </span>
  </Section>

  <Transition name="fade">
    <a id="download" v-if="taskState.result" :href="taskState.result" class="button button--highlight" download>
      download
    </a>
  </Transition>
</template>

<style lang="scss" scoped>
.task {
  display: flex;
  flex-flow: column;
  align-items: center;
  width: 100%;

  overflow: hidden;
  text-align: center;

  border: 1px solid transparent;
  transition: border 0.5s ease;
}

.task--error {
  border: 1px solid var(--text-colour-error);
}

.task--confirm {
  border: 1px solid var(--text-colour-confirm);
}

.task__info {
  color: var(--text-colour-tertiary);
  font-size: 0.75rem;
}

progress {
  margin: 0.5rem;
  width: 100%;
}

</style>
