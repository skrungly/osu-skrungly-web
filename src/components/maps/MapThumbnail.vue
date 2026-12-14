<script setup lang="ts">
import * as api from "@/api"

const props = defineProps<{
  map?: api.Beatmap
  rank?: number
}>()

const DIFFICULTY_HUES = [
  [0.1, 215],
  [1.2, 201],
  [2.0, 166],
  [2.5, 105],
  [3.3, 80],
  [4.2, 60],
  [4.9, -11],
  [5.8, -53],
  [6.7, -79],
  [9.0, -109],
]

function mapDifficultyStyle(diffValue: number) {
  let colour = "hsl(0, 0%, 0%)"

  // keep note of the previous values for colour interpolation
  var prevThreshold = 0
  var prevHue = DIFFICULTY_HUES[0][1]

  for (const [threshold, diffHue] of DIFFICULTY_HUES) {
    if (diffValue < threshold) {
      const darkness = diffValue ** 2 / 4

      const interval = (diffValue - prevThreshold) / (threshold - prevThreshold)
      const hue = prevHue + interval * (diffHue - prevHue)
      const sat = Math.min(100, diffValue * 100)

      colour = `hsl(${hue}, ${sat}%, ${40 - darkness}%)`
      break
    }

    prevThreshold = threshold
    prevHue = diffHue
  }

  return { "background-color": `${colour}` }
}
</script>

<template>
  <RouterLink :to="`/maps/${map.id}`" v-if="map" class="thumbnail">
    <img :src="`https://b.ppy.sh/thumb/${map.set_id}l.jpg`" />

    <div class="thumbnail__caption" :style="mapDifficultyStyle(map.diff)">
      <span>{{ map.diff.toFixed(2) }}&starf;</span>
    </div>
  </RouterLink>
</template>

<style lang="scss" scoped>
.thumbnail {
  height: 100%;
  max-height: 100%;
  aspect-ratio: 1;
}

.thumbnail img {
  width: 100%;
  aspect-ratio: 4 / 3;

  vertical-align: bottom;
  border-radius: var(--border-radius) var(--border-radius) 0 0;
}

.thumbnail__caption {
  display: flex;
  justify-content: center;
  align-items: center;

  height: calc(25% - 1px);
  border-radius: 0 0 var(--border-radius) var(--border-radius);
  border-top: 1px solid #000000;
  font-size: 0.75rem;
  text-shadow: var(--shadow-text);

  background-image: linear-gradient(175deg, transparent, #0008);
  color: var(--text-colour-primary);
}

@media screen and (max-width: 35rem) {
  .thumbnail__caption {
    font-size: 0.5rem;
  }
}
</style>
