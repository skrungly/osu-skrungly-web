<script setup lang="ts">
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome"
import { computed, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"

import * as api from "@/api"
import { auth } from "@/store"

import RadioButtons from "@/components/RadioButtons.vue"
import Section from "@/components/Section.vue"
import ScoreList from "@/components/scores/ScoreList.vue"
import MapStatsSection from "@/components/maps/MapStatsSection.vue"

const route = useRoute()
const router = useRouter()

const mapset = ref<api.Beatmap[]>([])
const beatmap = ref<api.Beatmap | null>(null)

const globalScores = ref(true)

const errorMsg = ref<string | null>(null)
const loading = ref(false)

const headerStyle = computed(() => ({
  "background-image": `linear-gradient(175deg, #0004, #000a 70%, #000d), url("https://assets.ppy.sh/beatmaps/${route.params.id}/covers/cover@2x.jpg")`,
}))

async function setRouteFromDifficulty() {
  router.replace({ hash: `#${beatmap.value?.id}` })
}

async function setDifficultyFromRoute() {
  let beatmapId = parseInt(route.hash.replace("#", ""))

  if (!beatmapId) {
    beatmap.value = mapset.value[0]
    return
  }

  if (beatmap.value?.id != beatmapId) {
    let selected = mapset.value.find(m => m.id == beatmapId)

    if (!selected) {
      beatmap.value = mapset.value[0]
      setRouteFromDifficulty()
      return
    }

    beatmap.value = selected
  }
}

async function fetchMapset() {
  mapset.value = []
  beatmap.value = null
  loading.value = true

  var response = await api.get(`/mapsets/${route.params.id}`)

  if (!response.ok) {
    errorMsg.value = `unable to fetch mapset [${response.status}]`
    loading.value = false
    return
  }

  mapset.value = await response.json()
  setDifficultyFromRoute()

  loading.value = false
  errorMsg.value = null
}

watch(beatmap, setRouteFromDifficulty)
watch(() => route.hash, setDifficultyFromRoute)
watch(() => route.params.id, fetchMapset, { immediate: true })
</script>

<template>
  <Section v-if="mapset.length && beatmap" :style="headerStyle" class="map-header" allow-full-width>
    <div class="map-header__info text--shadow">
      <a :href="`https://osu.ppy.sh/beatmapsets/${beatmap.set_id}`" class="map-header__title">
        {{ beatmap.artist }} - {{ beatmap.title }}
      </a>

      <span class="map-header__creator">mapped by {{ beatmap.creator }}</span>
    </div>

    <div class="map-header__options">
      <select class="select map-header__select" v-model="beatmap">
        <option v-for="map in mapset.sort((a, b) => b.diff - a.diff)" :value="map">{{ map.version }} ({{ map.diff.toFixed(2) }}&starf;)</option>
      </select>

      <div class="media--tablet">
        <div class="map-stats">
          <MapStatsSection v-if="beatmap" :beatmap="beatmap"/>
        </div>
      </div>
    </div>
  </Section>

  <Section class="map-stats media--mobile">
    <MapStatsSection v-if="beatmap" :beatmap="beatmap"/>
  </Section>

  <Section v-if="beatmap" class="flex-column" allow-full-width>
    <div class="score-section__header">
      <span class="text--section-title"><FontAwesomeIcon icon="trophy"/>leaderboard</span>
      <RadioButtons
        v-model="globalScores"
        :options="{ global: true, personal: false }"
        default="global"
        :disabled="!auth.player ? ['personal'] : undefined"
      />
    </div>

    <ScoreList
      :map="beatmap"
      :mode="beatmap.mode"
      sort="score"
      :status="globalScores ? api.ScoreStatusQuery.Best : api.ScoreStatusQuery.Passed"
      :player="!globalScores && auth.player ? auth.player : undefined"
      :page-limit="5"
    />
  </Section>
</template>

<style lang="scss" scoped>
.map-header {
  display: flex;
  flex-flow: column;
  justify-content: space-between;
  gap: 1rem;

  background-position: center;
  background-size: cover;
}

.map-header__info {
  display: flex;
  flex-flow: column;
  height: 8rem;
  padding: 0 1rem;

  text-wrap: nowrap;
  overflow: hidden;
}

.map-header__title {
  font-size: 1.75rem;
  text-overflow: ellipsis;
  overflow: hidden;
  margin-top: auto;
}

.map-header__creator {
  color: var(--text-colour-secondary);
  margin-bottom: auto;
}

.map-header__options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.map-header__select {
  min-width: 0;
  width: 20rem;
  text-overflow: ellipsis;
}

.map-header__options .media--tablet {
  flex-shrink: 0;
}

.media--tablet .map-stats {
  display: flex;
  flex-flow: column;
  justify-content: end;
  gap: 1rem;
  flex-shrink: 0;
}

.score-section__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

@media screen and (max-width: 50em) {
  .map-header__info {
    height: 5rem;
  }

  .map-header__title {
    font-size: 1.5rem;
  }
}

@media screen and (max-width: 35em) {
  .map-header__select {
    width: 100%;
  }

  .score-section {
    gap: 0.5rem
  }

  .score-section__header {
    flex-flow: column;
    align-items: center;
  }

  .score-section__header h2 {
    margin: 0.5rem 0;
  }
}
</style>
