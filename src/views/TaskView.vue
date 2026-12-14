<script setup lang="ts">
import { useRoute } from "vue-router"

import TaskMonitor from "@/components/tasks/TaskMonitor.vue"

const route = useRoute()

const taskUuid = route.params.task as string
</script>

<template>
  <div class="page">
    <main class="task-section">
      <TaskMonitor :task="taskUuid" @task-update="undefined"/>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.task-section {
  display: flex;
  flex-flow: column;
  align-items: center;
  gap: var(--section-margin);

  width: min(100%, 25rem);
  max-width: var(--content-width);
  margin: var(--section-padding);
}
</style>
