<script setup lang="ts">
import { useRoute } from "vue-router"

import TaskMonitor from "@/components/tasks/TaskMonitor.vue"

const route = useRoute()
</script>

<template>
  <div class="page">
    <main class="task-section">
      <TaskMonitor :task="route.params.task"/>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.task-section {
  width: min(100%, 25rem);
  max-width: var(--content-width);
  margin: var(--section-padding);
}
</style>
