<script setup lang="ts">
import { computed } from "vue"

import { Score } from "@/api"
import { timeAgo } from "@/utils"

import SummaryCard from "../SummaryCard.vue"
import MapThumbnail from "../maps/MapThumbnail.vue"
import ScoreSummaryLine from "./ScoreSummaryLine.vue"
import PlayerAvatar from "../players/PlayerAvatar.vue"
import ScoreRankingOverlay from "./ScoreRankingOverlay.vue"

const props = defineProps<{
  score?: Score
  rank?: number
  showPlayer?: boolean
}>()

const timestamp = computed(
  () => props.score ? new Date(Date.parse(props.score.play_time)) : undefined
)
</script>

<template>
  <SummaryCard v-if="score" :bg-img="`https://assets.ppy.sh/beatmaps/${score.beatmap.set_id}/covers/cover@2x.jpg`" class="score-card">
    <div :class="showPlayer ? 'score-card__avatar' : 'score-card__thumbnail'">
      <PlayerAvatar v-if="showPlayer" :player="score.player" :rank="rank"/>
      <MapThumbnail v-else :map="score.beatmap"/>
      <ScoreRankingOverlay
        v-if="rank !== undefined"
        :rank="rank"
        class="score-card__rank"
        :class="{ 'score-card__rank--map': !showPlayer }"
      />
    </div>

    <div class="score-card__body">
      <RouterLink :to="`/maps/${score.beatmap.id}`" class="score-card__title-line">
        <span class="score-card__title">{{ score.beatmap.title }}</span>
        <span class="score-card__diff-name">[{{ score.beatmap.version }}]</span>
      </RouterLink>

      <ScoreSummaryLine :score="score"/>

      <span v-if="timestamp" class="score-card--secondary" :title="timestamp.toLocaleString()">
        played {{ timeAgo.format(timestamp) }}
      </span>
    </div>

    <span class="score-card__pp">
      <div :class="{'score-card__pp--unranked': score.beatmap.status != 2 && score.beatmap.status != 3}">
        {{ score.pp.toFixed(0).toLocaleString() }}pp
      </div>
      <div v-if="rank" class="score-card__info score-card--secondary">
        weighted {{ (score.pp * 0.95 ** (rank - 1)).toFixed(0) }}pp
      </div>
    </span>
  </SummaryCard>

  <SummaryCard v-else empty/>
</template>

<style lang="scss" scoped>
.score-card {
  display: flex;
  flex-flow: row;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-colour-secondary);
}

.score-card--secondary, .score-card__diff-name {
  font-size: 0.9rem;
}

.score-card__thumbnail, .score-card__avatar {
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

.score-card__rank--map {
  height: 75%;
  border-radius: var(--border-radius) var(--border-radius) 0 0;
}

.score-card:hover .score-card__rank {
  opacity: 100%;
}

.score-card__body {
  margin-right: auto;
  min-width: 0;
  overflow: hidden;
}

.score-card__title-line {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;

  // stop invisible width obstructing the top of the score card
  max-width: fit-content;

  color: var(--text-colour-secondary);
  font-size: 1rem;
}

// when hovering over the map name or thumbnail, underline the map
// name too. note: it wouldn't make sense to underline the map name
// if a player avatar is shown, so .score-card__avatar is left out.
.score-card__title-line:hover,
.score-card__thumbnail:hover ~ .score-card__body .score-card__title-line {
  text-decoration: underline;
}

.score-card__title-line span {
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 1;
}

.score-card__title, .score-card__pp {
  color: var(--text-colour-primary);
  font-size: 1.1rem;
}

.score-card__info {
  color: var(--text-colour-secondary);
  font-size: 0.9rem;
}

.score-card__pp {
  text-align: right;
  margin-right: 0.5rem;
}

.score-card__pp--unranked {
  color: var(--text-colour-secondary);
}

@media screen and (max-width: 35em) {
  .score-card {
    font-size: 0.9rem;
  }

  .score-card--secondary {
    display: none;
  }

  .score-card__title, .score-card__pp {
    font-size: 1rem;
  }

  .score-card__info {
    font-size: 0.9rem;
  }
}
</style>
