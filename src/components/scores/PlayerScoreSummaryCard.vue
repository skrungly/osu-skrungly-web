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

    <div class="score-card__body">
      <RouterLink :to="`/players/${score.player.name}`" class="score-card__player">{{ score.player.name }}</RouterLink>

      <ScoreSummaryLine :score="score"/>

      <span v-if="timestamp" class="score-card--tertiary" :title="timestamp.toLocaleString()">
        played {{ timeAgo.format(timestamp) }}
      </span>
    </div>

    <span class="score-card__pp" :class="{'text--secondary': score.beatmap.status != 2 && score.beatmap.status != 3 || score.status != 2}">
      {{ score.pp.toFixed(0).toLocaleString() }}pp
    </span>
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

.score-card__body {
  display: flex;
  flex-flow: column;
  font-size: 0.9rem;
  margin-right: auto;
  overflow: auto;
}

.score-card__stats {
  color: var(--text-colour-tertiary);
}

.score-card__player, .score-card__pp {
  font-size: 1.1rem;

  // stop invisible width obstructing the top of the score card
  max-width: fit-content;
}

// when hovering over the username or avatar, underline the username
.score-card__player:hover,
.score-card__avatar:hover ~ .score-card__body .score-card__player {
  text-decoration: underline;
}

.score-card--secondary {
  color: var(--text-colour-secondary);
}

.score-card--secondary.highlight-text {
  opacity: 90%;
}

.score-card--tertiary {
  color: var(--text-colour-tertiary);
}

@media screen and (max-width: 35em) {
  .score-card {
    gap: 0.5rem;
  }

  .score-card__player, .score-card__pp {
    font-size: 1rem;
  }

  .score-card__pp {
    margin: 0 0.5rem;
  }

  .score-card__stats {
    font-size: 0.8rem;
  }

  .score-card--tertiary {
    display: none;
  }
}
</style>
