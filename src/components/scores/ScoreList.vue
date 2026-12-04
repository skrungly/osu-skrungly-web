<script setup lang="ts">
import { computed, ref, toRef, watch } from "vue"

import * as api from "@/api"

import PlayerScoreSummaryCard from "./PlayerScoreSummaryCard.vue"
import PaginationButtons from "../PaginationButtons.vue"
import ScoreGalleryModal from "./ScoreGalleryModal.vue"
import MapScoreSummaryCard from "./MapScoreSummaryCard.vue"
import { auth } from "@/store.js"

const RANKED_SORTS: api.ScoreSortOption[] = ["pp", "score", "combo", "length"]

const props = defineProps<{
  player?: api.Player
  map?: api.Beatmap
  mode: api.GameMode
  sort: api.ScoreSortOption
  status?: api.ScoreStatusQuery | api.ScoreStatus
  pinned?: boolean
  pageLimit: number

  // if a score is pinned elsewhere, use this to refresh
  lastUpdatedAt?: number
}>()

const emit = defineEmits<{
  (e: "refreshPins"): void
}>()

const player = toRef(props, "player")
const map = toRef(props, "map")
const mode = toRef(props, "mode")
const sort = toRef(props, "sort")
const pinned = toRef(props, "pinned")

const lastUpdatedAt = toRef(props, "lastUpdatedAt")
const canSortPins = computed(
  () => (auth.player && props.player && auth.player.id === props.player.id) ?? false
)

const scores = ref<api.Score[]>([])

const errorMessage = ref<string | null>(null)
const loading = ref(true)

const chosenPage = ref<number>(1)
const fetchedPage = ref<number>(1)
const finalPage = ref<number | null>(null)

const chosenScore = ref<api.Score | null>(null)

function scoreRank(index: number): number {
  return (fetchedPage.value - 1) * props.pageLimit + index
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
    pinned: pinned.value ? true : undefined,
    page: page - 1,
    limit: props.pageLimit,
    status: props.status ?? (
      sort.value == "score"
      ? api.ScoreStatusQuery.Best
      : api.ScoreStatusQuery.Passed
    ),
  }

  const response = await api.get("/scores", params)

  if (reset) {
    finalPage.value = null
  }

  // do nothing if this is not the newest page request
  if (fetchedPage.value !== page) {
    return
  }

  if (!response.ok) {
    errorMessage.value = `failed to fetch scores [${response.status}]`
    return
  }

  let newScores = await response.json() as api.Score[]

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

async function movePinnedScore(score: api.Score, newIndex: number) {
  if (!auth.player || auth.player.id !== score.player.id) {
    // not sure how you'd end up here ngl
    return
  }

  loading.value = true

  const params: api.ScoreQuery = {
    player: player.value?.id,
    beatmap: map.value?.id,
    mode: mode.value,
    sort: sort.value,
    pinned: pinned.value ? true : undefined,
    page: newIndex,
    limit: 1,
    status: props.status,
  }

  const response = await api.get("/scores", params)

  // probably not a big deal, so just refresh
  if (!response.ok) {
    loading.value = false
    return
  }

  const scores = await response.json() as api.Score[]

  // must be out of range, so ignore
  if (scores.length === 0) {
    loading.value = false
    return
  }

  const newPosition = scores[0].pinned

  await api.patch(`/scores/${score.id}`, { pinned: newPosition })

  await refreshPins()

  loading.value = false
}

async function refreshPins() {
  if (pinned.value) {
    // force a refresh if there's a chance of emptying the list
    await fetchScores(scores.value.length == 1)
  }

  emit('refreshPins')
}

watch(lastUpdatedAt, async () => {
  finalPage.value = null
  await fetchScores(scores.value.length == 1)
})

watch(chosenPage, () => fetchScores(false))
watch([player, map, mode], () => fetchScores(true), { immediate: true })
</script>

<template>
  <span v-if="errorMessage" class="text--error">{{ errorMessage }}</span>

  <div v-if="scores.length" class="score-section">
    <div class="score-page">
      <div class="score-list" :class="{ 'loading': loading }">
        <div v-for="index in (finalPage == 1 ? scores.length : pageLimit)">
          <!-- focus on player info if we're showing a map leaderboard or frontpage pb's -->
          <PlayerScoreSummaryCard
            v-if="map || sort == 'frontpage'"
            :score="scores[index - 1]"
            :rank="RANKED_SORTS.includes(sort) ? scoreRank(index) : undefined"
            :background="!map"
            @click="chosenScore = scores[index - 1]"
            class="score-card"
          />

          <MapScoreSummaryCard
            v-else
            :score="scores[index - 1]"
            :rank="RANKED_SORTS.includes(sort) ? scoreRank(index) : undefined"
            @click="chosenScore = scores[index - 1]"

            :can-move-up="pinned && canSortPins && (fetchedPage > 1 || index > 1)"
            :can-move-down="pinned && canSortPins && !(fetchedPage == finalPage && index == scores.length )"
            @move-pin="(s) => movePinnedScore(scores[index - 1], scoreRank(index) - s - 1)"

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

  <div v-else-if="!loading" class="score-section score-section--empty">
    <span class="text--tertiary">there aren't any scores here yet.</span>
  </div>

  <ScoreGalleryModal
    @update:open="() => chosenScore = null"
    @change-pin-state="refreshPins"
    :open="chosenScore !== null"
    :score="chosenScore ?? undefined"
  />
</template>

<style lang="scss" scoped>
.score-section {
  display: flex;
  flex-flow: column;
  gap: 0.5rem;
  min-width: 100%;
  overflow: hidden;
}

.score-section--empty {
  align-items: center;
  text-align: center;
  margin: 1rem 0;
  gap: 1rem;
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

.score-list.loading {
  pointer-events: none;
}

.score-card {
  cursor: pointer;
}

.error-text {
  text-align: center;
}
</style>
