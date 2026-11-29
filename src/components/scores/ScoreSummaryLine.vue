<script setup lang="ts">
import * as api from "@/api"

const props = defineProps<{ score: api.Score }>()
</script>

<template>
  <div class="score-summary">
    <span class="score-summary__grade" :data-grade="score.grade">{{ api.SCORE_GRADES[score.grade] }}</span>
    <span>&nbsp; {{ api.getModString(score.mods) }}</span>
    &middot;
    <span>{{ score.score.toLocaleString() }}</span>
    &middot;
    <span>{{ score.acc.toFixed(2).toLocaleString() }}%</span>
    &middot;
    <span :class="{ 'highlight-text': score.perfect }">
      {{ score.max_combo.toLocaleString() }}x
    </span>
  </div>
</template>

<style lang="scss" scoped>
.score-summary {
  color: var(--text-colour-tertiary);
}

.score-summary span {
  color: var(--text-colour-secondary);
}

.score-summary__grade[data-grade="SH"],
.score-summary__grade[data-grade="XH"] { color: #d0d0d0; }
.score-summary__grade[data-grade="X"] { color: #ccb202; }
.score-summary__grade[data-grade="S"] { color: #cca035; }
.score-summary__grade[data-grade="A"] { color: #5bbf0b; }
.score-summary__grade[data-grade="B"] { color: #026af3; }
.score-summary__grade[data-grade="C"] { color: #d217e5; }
.score-summary__grade[data-grade="D"] { color: #e20012; }
</style>
