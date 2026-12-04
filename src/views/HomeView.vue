<script setup lang="ts">
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome"
import { onMounted, ref } from "vue"

import * as api from "@/api"

import MapSummaryCard from "@/components/maps/MapSummaryCard.vue"
import MapScoreSummaryCard from "@/components/scores/MapScoreSummaryCard.vue"
import Section from "@/components/Section.vue"

const GLOBAL_STATS_NAMES: { [K in keyof Partial<api.GlobalStats>]: string } = {
  pp: "pp earned",
  plays: "plays uploaded",
  total_hits: "notes hit",
  tscore: "total score",
} as const

const errorMessage = ref<string | null>(null)

const stats = ref<api.GlobalStats | null>(null)
const popularMaps = ref<api.Beatmap[]>([])
const recentScores = ref<api.Score[]>([])

onMounted(async () => {
  errorMessage.value = null;

  const statsResponse = await api.get("/stats");

  if (!statsResponse.ok) {
    errorMessage.value = `failed to fetch global stats [${statsResponse.status}]`;
    return;
  }

  stats.value = await statsResponse.json();

  const popularMapsResponse = await api.get("/maps", {
    sort: "popular",
    limit: 5,
  });

  if (!popularMapsResponse.ok) {
    errorMessage.value = `failed to fetch popular maps [${popularMapsResponse.status}]`;
    return;
  }

  popularMaps.value = await popularMapsResponse.json();

  const recentScoresResponse = await api.get("/scores", {
    sort: "frontpage",
    limit: 5,
  });

  if (!recentScoresResponse.ok) {
    errorMessage.value = `failed to fetch recent scores [${recentScoresResponse.status}]`;
  }

  recentScores.value = await recentScoresResponse.json();
})
</script>

<template>
  <Section v-if="errorMessage">
    <span class="error-text">{{ errorMessage }}</span>
  </Section>

  <Section v-if="stats" class="container">
    <div v-if="stats" v-for="[stat, name] in Object.entries(GLOBAL_STATS_NAMES)" class="stats">
      <span class="stats__value">{{ stats[stat as keyof typeof GLOBAL_STATS_NAMES].toLocaleString() }}</span>
      <span class="stats__name">{{ name }}</span>
    </div>
  </Section>

  <div class="page-split">
    <section class="card flex-column" v-if="recentScores">
      <span class="text--section-title"><FontAwesomeIcon icon="clock-rotate-left" />recent pb scores</span>
      <div class="info-list">
        <MapScoreSummaryCard
          v-for="score in recentScores"
          :map="score.beatmap"
          :score="score"
          show-player
        />
      </div>
    </section>

    <section class="card flex-column" v-if="popularMaps">
      <span class="text--section-title"><FontAwesomeIcon icon="music" />most popular maps</span>
      <div class="info-list">
        <MapSummaryCard v-for="map in popularMaps" :map="map"/>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.page-split {
  display: flex;
  flex-flow: row;
  gap: var(--section-margin);
  margin: 0 var(--section-margin);

  section {
    width: 0;
    flex-grow: 1;
    padding: var(--section-padding);
  }
}

.info-list {
  display: flex;
  flex-flow: column;
  gap: 1rem;
}

@media screen and (max-width: 65em) {
  .page-split {
    flex-flow: column;

    section {
      width: inherit;
    }
  }
}
</style>
