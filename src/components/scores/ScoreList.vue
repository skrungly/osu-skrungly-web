<script setup lang="ts">
import { ref, toRef, watch } from "vue"

import * as api from "@/api"

import PlayerScoreSummaryCard from "./PlayerScoreSummaryCard.vue"
import PaginationButtons from "../PaginationButtons.vue"
import MapScoreSummaryCard from "./MapScoreSummaryCard.vue"

const RANKED_SORTS: api.ScoreSortOption[] = ["pp", "score", "combo"]

const props = defineProps<{
  player?: api.Player
  map?: api.Beatmap
  mode: api.GameMode
  sort: api.ScoreSortOption
  status?: api.ScoreStatusQuery | api.ScoreStatus
  pageLimit: number
}>()

const player = toRef(props, "player")
const map = toRef(props, "map")
const mode = toRef(props, "mode")
const sort = toRef(props, "sort")

const scores = ref<api.Score[]>([])

const errorMessage = ref<string | null>(null)
const loading = ref(true)

const chosenPage = ref<number>(1)
const fetchedPage = ref<number | null>(null)
const finalPage = ref<number | null>(null)

function scoreRank(index: number): number | null {
  if (RANKED_SORTS.includes(sort.value) && fetchedPage.value) {
    return (fetchedPage.value - 1) * props.pageLimit + index
  } else {
    return null
  }
}

async function fetchScores(reset: boolean = false) {
  let page = reset ? 1 : chosenPage.value
  fetchedPage.value = page

  loading.value = true

  const params: api.ScoreQuery = {
    player: player.value?.id,
    beatmap: map.value?.id,
    mode: mode.value,
    sort: sort.value,
    page: page - 1,
    limit: props.pageLimit,
    status: props.status ?? (
      sort.value == "score"
      ? api.ScoreStatusQuery.Best
      : api.ScoreStatusQuery.Passed
    ),
  }

  const response = await api.get("/scores", params)

  // do nothing if this is not the newest page request
  if (fetchedPage.value !== page) {
    return
  }

  if (!response.ok) {
    errorMessage.value = `failed to fetch scores [${response.status}]`
    return
  }

  let newScores = await response.json() as api.Score[]

  if (reset) {
    finalPage.value = null
  }

  if (newScores.length == 0) {
    // we went past the last page or there are none
    finalPage.value = Math.max(1, page - 1)
    page = finalPage.value

  } else if (newScores.length < props.pageLimit) {
    // there are no more pages
    finalPage.value = page

  }

  if (reset || newScores.length > 0) {
    scores.value = newScores
  }

  chosenPage.value = page
  errorMessage.value = null
  loading.value = false
}

watch(chosenPage, () => fetchScores(false))
watch([player, map, mode], () => fetchScores(true), { immediate: true })
</script>

<template>
  <span v-if="errorMessage" class="text--error">{{ errorMessage }}</span>

  <div v-if="scores" class="score-section">
    <div class="score-page">
      <div class="score-list" :class="{ 'loading': loading }">
        <div v-for="index in (finalPage == 1 ? scores.length : pageLimit)">
          <!-- focus on player info if we're showing a map leaderboard or frontpage pb's -->
          <PlayerScoreSummaryCard
            v-if="map || sort == 'frontpage'"
            :score="scores[index - 1]"
            :rank="scoreRank(index) ?? undefined"
            :background="!map"
            class="score-card"
          />

          <MapScoreSummaryCard
            v-else
            :score="scores[index - 1]"
            :rank="scoreRank(index) ?? undefined"
            class="score-card"
          />
        </div>
      </div>
    </div>

    <PaginationButtons
      v-if="finalPage != 1"
      v-model="chosenPage"
      :final-page="finalPage"
      :loading="loading"
    />
  </div>
</template>

<style lang="scss" scoped>
.score-section {
  display: flex;
  flex-flow: column;
  gap: 0.5rem;
  min-width: 100%;
  overflow: hidden;
}

.score-page {
  overflow: hidden;
}

.score-list {
  display: flex;
  flex-flow: column;
  max-width: 100%;
  gap: 0.5rem;
}

.error-text {
  text-align: center;
}
</style>
