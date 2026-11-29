<script setup lang="ts">
import { computed } from "vue"

import { Score } from "@/api"
import { timeAgo } from "@/utils"

import PlayerAvatar from "../players/PlayerAvatar.vue"
import ScoreRankingOverlay from "../scores/ScoreRankingOverlay.vue"
import SummaryCard from "../SummaryCard.vue"
import ScoreSummaryLine from "./ScoreSummaryLine.vue"

const props = defineProps<{
  score?: Score
  rank?: number
}>()

const timestamp = computed(
  () => props.score ? new Date(Date.parse(props.score.play_time)) : undefined
)
</script>

<template>
  <SummaryCard v-if="score" class="score-card">
    <div class="score-card__avatar">
      <PlayerAvatar :player="score.player"/>
      <ScoreRankingOverlay v-if="rank" :rank="rank" class="score-card__rank"/>
    </div>

    <div class="score-info">
      <RouterLink :to="`/players/${score.player.name}`" class="score-info__player">{{ score.player.name }}</RouterLink>

      <ScoreSummaryLine :score="score"/>

      <span v-if="timestamp" class="score-info--tertiary" :title="timestamp.toLocaleString()">
        played {{ timeAgo.format(timestamp) }}
      </span>
    </div>

    <span class="score-info__pp">{{ score.pp.toFixed(0).toLocaleString() }}pp</span>
  </SummaryCard>

  <SummaryCard v-else empty/>
</template>

<style lang="scss" scoped>
.score-card {
  display: flex;
  flex-flow: row;
  align-items: center;
  gap: 1rem;
}

.score-card__avatar {
  position: relative;
  height: 100%;
  aspect-ratio: 1;
}

.score-card__rank {
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;
  border-radius: var(--border-radius);
}

.score-card:hover .score-card__rank {
  opacity: 100%;
}

.score-info {
  display: flex;
  flex-flow: column;
  font-size: 0.9rem;
  margin-right: auto;
}

.score-info__stats {
  color: var(--text-colour-tertiary);
}

.score-info__player, .score-info__pp {
  font-size: 1.1rem;
}

.score-info--secondary {
  color: var(--text-colour-secondary);
}

.score-info--secondary.highlight-text {
  opacity: 90%;
}

.score-info--tertiary {
  color: var(--text-colour-tertiary);
}

@media screen and (max-width: 35em) {
  .score-card {
    gap: 0.5rem;
  }

  .score-info__player, .score-info__pp {
    font-size: 1rem;
  }

  .score-info__stats {
    font-size: 0.8rem;
  }

  .score-info--tertiary {
    display: none;
  }
}
</style>
