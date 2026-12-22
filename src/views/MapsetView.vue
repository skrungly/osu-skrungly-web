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

// mapsets with bancho-submitted rates can sometimes have differences
// between difficulties if rates aren't recreated/resubmitted after
// edits (for example, mapset 557366). if this option is enabled, only
// custom rates will be grouped. TODO: figure out if this should be
// user-toggleable, or if it's even necessary at all.
const groupOriginalRates = ref(true)

const ppyDiffs = ref<api.Beatmap[]>([])
const baseDiffs = ref<api.Beatmap[]>([])
const unplayedDiffs = ref<api.Beatmap[]>([])

// for each pattern_md5 found, keep a record of rates
const baseRatesByPattern = ref<Record<string, api.Beatmap>>({})
const allRatesByPattern = ref<Record<string, api.Beatmap[]>>({})
const customRatesByPattern = ref<Record<string, api.Beatmap[]>>({})

const selectableRates = computed(
  () => groupOriginalRates.value ? allRatesByPattern.value : customRatesByPattern.value
)

const chosenDiff = ref<api.Beatmap | null>(null)
const chosenRate = ref<api.Beatmap | null>(null)

const showGlobalScores = ref(true)

const errorMsg = ref<string | null>(null)
const loading = ref(false)

const headerStyle = computed(() => ({
  "background-image": `linear-gradient(175deg, #0004, #000a 70%, #000d), url("https://assets.ppy.sh/beatmaps/${route.params.id}/covers/cover@2x.jpg")`,
}))

async function selectDefaultDiff() {
  // choose the highest base difficulty by default
  if (baseRatesByPattern.value) {
    chosenDiff.value = Object.values(baseRatesByPattern.value)
      .reduce((top, map) => map.diff > top.diff && map.passes > 0 ? map : top)

    chosenRate.value = chosenDiff.value
  }

  await setRouteForDiff()
}

async function setRouteForDiff() {
  if (!chosenRate.value) {
    router.replace({ hash: '' })
    return
  }

  console.log(`set route from diff ${chosenRate.value.id}`)
  router.replace({ hash: `#${chosenRate.value.id}` })
}

async function setDiffRateFromRoute() {
  const beatmapId = parseInt(route.hash.replace("#", ""))

  if (!beatmapId) {
    await selectDefaultDiff()
    return
  }

  if (chosenRate.value?.id == beatmapId) {
    // nothing to do
    return
  }

  console.log(`set rate from route ${route.hash}`)

  const selected = mapset.value.find(m => m.id == beatmapId)

  if (selected) {
    chosenRate.value = selected
  } else {
    await selectDefaultDiff()
  }

  const needsBaseDiff = groupOriginalRates.value || chosenRate.value?.server === "rate"

  if (chosenRate.value?.pattern_md5 && needsBaseDiff) {
    chosenDiff.value = baseRatesByPattern.value[chosenRate.value.pattern_md5]
  } else {
    chosenDiff.value = chosenRate.value
  }
}

async function setRateOnDiffChange() {
  if (!groupOriginalRates.value || !chosenDiff.value?.pattern_md5) {
    chosenRate.value = chosenDiff.value
    return
  }

  chosenRate.value = baseRatesByPattern.value[chosenDiff.value.pattern_md5]
}

async function fetchMapset() {
  console.log(`fetch mapset ${route.params.id}`)
  mapset.value = []

  ppyDiffs.value = []
  baseDiffs.value = []
  unplayedDiffs.value = []

  baseRatesByPattern.value = {}
  allRatesByPattern.value = {}
  customRatesByPattern.value = {}

  chosenRate.value = null
  loading.value = true

  var response = await api.get(`/mapsets/${route.params.id}`)

  if (!response.ok) {
    errorMsg.value = `unable to fetch mapset [${response.status}]`
    loading.value = false
    return
  }

  mapset.value = await response.json()

  console.log(`\nfound ${mapset.value.length} diffs. grouping rates...`)
  for (const diff of mapset.value) {
    if (diff.server === "osu!") {
      ppyDiffs.value.push(diff)
    }

    if (diff.passes === 0) {
      // skip unplayed custom rates altogether to avoid clutter
      if (diff.server === "rate") {
        continue
      }

      unplayedDiffs.value.push(diff)
    }

    console.log(`[${diff.version}] => ${diff.pattern_md5}`)

    if (diff.pattern_md5) {
      // group difficulties by their patterning
      if (!(diff.pattern_md5 in allRatesByPattern.value)) {
        allRatesByPattern.value[diff.pattern_md5] = []
        customRatesByPattern.value[diff.pattern_md5] = []
      }

      allRatesByPattern.value[diff.pattern_md5].push(diff)

      if (diff.server === "rate") {
        customRatesByPattern.value[diff.pattern_md5].push(diff)
      }
    }
  }

  console.log("\nestablishing base rates...")
  // try to figure out the base difficulty of each pattern
  for (const [pattern, rates] of Object.entries(allRatesByPattern.value)) {
    rates.sort((a, b) => a.bpm - b.bpm)
    // gather together a few clues to guess the base diff. there may
    // be some weird edge cases so use as much info as possible.
    console.log(`${pattern}:`)

    // the easiest case is if there's only one diff.
    if (rates.length === 1) {
      console.log(`- no other rates found [${rates[0].version}]`)
      baseRatesByPattern.value[pattern] = rates[0]
      continue
    }

    // if only one diff is from ppy, it must be the base diff.
    let ppyDiffCount = 0
    let ppyBaseDiff: api.Beatmap | undefined = undefined

    // also check if only one diff name contains '1.0'
    let baseMultiplierCount = 0
    let baseMultiplierDiff: api.Beatmap | undefined = undefined

    // it's worth tracking the shortest diff name, because if the
    // previous two tests fail then we can check if this diff name is
    // a substring of all the others.
    let subStrDiff: api.Beatmap | undefined = undefined

    for (const rate of rates) {
      if (rate.server === "osu!") {
        ppyDiffCount++
        ppyBaseDiff = ppyDiffCount === 1 ? rate : undefined
      }

      if (!subStrDiff || rate.version.length < subStrDiff.version.length) {
        subStrDiff = rate
      }

      if (rate.version.match(/1\.0[0x]/)) {
        baseMultiplierCount++
        baseMultiplierDiff = baseMultiplierCount === 1 ? rate : undefined
      }
    }

    if (ppyBaseDiff) {
      console.log(`- found one ppy-submitted diff: [${ppyBaseDiff.version}]`)
      baseRatesByPattern.value[pattern] = ppyBaseDiff
      continue
    }

    if (baseMultiplierDiff) {
      console.log(`- found a diff labelled '1.0': [${baseMultiplierDiff.version}]`)
      baseRatesByPattern.value[pattern] = baseMultiplierDiff
      continue
    }

    if (subStrDiff) {
      let isSubstr = true

      for (const rate of rates) {
        if (!rate.version.includes(subStrDiff.version)) {
          isSubstr = false
          break
        }
      }

      if (isSubstr) {
        console.log(`- found diff name that is substring of all others [${subStrDiff.version}]`)
        baseRatesByPattern.value[pattern] = subStrDiff
        continue
      }
    }

    let ppySlowestDiff = allRatesByPattern.value[pattern]
      .filter(diff => diff.server === "osu!")
      .reduce((slowest, diff) => diff.bpm < slowest.bpm ? diff : slowest)

    console.log(`- assuming that lowest bpm rate corresponds to 1.0x [${ppySlowestDiff.version}]`)
    // we've tried everything. fall back to the easiest ppy diff
    baseRatesByPattern.value[pattern] = ppySlowestDiff
  }

  baseDiffs.value = [
    ...Object.values(baseRatesByPattern.value),
    ...ppyDiffs.value.filter(diff => !diff.pattern_md5),
  ]

  // sort all diff lists from hardest to easiest
  for (const diffArray of [ppyDiffs, unplayedDiffs, baseDiffs]) {
    diffArray.value.sort((a, b) => b.diff - a.diff)
  }

  await setDiffRateFromRoute()

  loading.value = false
  errorMsg.value = null
}

watch(chosenRate, setRouteForDiff)
watch(() => route.hash, setDiffRateFromRoute)
watch(() => route.params.id, fetchMapset, { immediate: true })
</script>

<template>
  <Section v-if="mapset.length && chosenRate" :style="headerStyle" class="map-header" allow-full-width>
    <div class="map-header__info text--shadow">
      <a :href="`https://osu.ppy.sh/beatmapsets/${chosenRate.set_id}`" class="map-header__title">
        {{ chosenRate.artist }} - {{ chosenRate.title }}
      </a>

      <span class="map-header__creator">mapped by {{ chosenRate.creator }}</span>
    </div>

    <div class="map-header__diff-info">
      <div class="map-header__diff-options">
        <select class="select map-header__diff-select" v-model="chosenDiff" @change="setRateOnDiffChange">
          <option
            v-for="map of groupOriginalRates ? baseDiffs : ppyDiffs"
            :value="map"
            :disabled="unplayedDiffs.includes(map)"
          >
            {{ map.version }} ({{ map.diff.toFixed(2) }}&starf;)
          </option>
        </select>

        <select
          v-if="chosenDiff?.pattern_md5"
          v-model="chosenRate"
          :disabled="selectableRates[chosenDiff.pattern_md5].length == (groupOriginalRates ? 1 : 0)"
          class="select map-header__rate-select"
        >
          <option v-if="!groupOriginalRates" :value="chosenDiff">{{ (1).toFixed(2) }}x</option>
          <option
            v-for="rate in selectableRates[chosenDiff.pattern_md5]"
            :value="rate"
            :disabled="unplayedDiffs.includes(rate)"
          >
            {{ (rate.bpm / chosenDiff.bpm ).toFixed(2) }}x
          </option>
        </select>
      </div>

      <div class="media--tablet">
        <div class="map-stats">
          <MapStatsSection v-if="chosenRate" :beatmap="chosenRate"/>
        </div>
      </div>
    </div>
  </Section>

  <Section class="map-stats media--mobile">
    <MapStatsSection v-if="chosenRate" :beatmap="chosenRate"/>
  </Section>

  <Section v-if="chosenRate" class="flex-column" allow-full-width>
    <div class="score-section__header">
      <span class="text--section-title"><FontAwesomeIcon icon="trophy"/>leaderboard</span>
      <RadioButtons
        v-model="showGlobalScores"
        :options="{ global: true, personal: false }"
        default="global"
        :disabled="!auth.player ? ['personal'] : undefined"
      />
    </div>

    <ScoreList
      :map="chosenRate"
      :mode="chosenRate.mode"
      sort="score"
      :status="showGlobalScores ? api.ScoreStatusQuery.Best : api.ScoreStatusQuery.Passed"
      :player="!showGlobalScores && auth.player ? auth.player : undefined"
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

.map-header__diff-info {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.map-header__diff-options {
  display: flex;
  gap: 1rem;
  flex-grow: 1;
}

.map-header__diff-select {
  min-width: 0;
  max-width: 18rem;
  text-overflow: ellipsis;
  flex-grow: 1;
}

.map-header__rate-select {
  min-width: 5rem;
}

.map-header__options .media--tablet {
  flex-shrink: 0;
}

.media--tablet .map-stats {
  display: flex;
  justify-content: center;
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

  .map-header__diff-info {
    flex-flow: column;
  }

  .map-header__diff-options {
    justify-content: center;
  }
}

@media screen and (max-width: 35em) {
  .map-header__options {
    flex-wrap: nowrap;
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
