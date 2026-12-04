<script setup lang="ts">
import * as api from "@/api"
import SummaryCard from "../SummaryCard.vue";
import MapThumbnail from "./MapThumbnail.vue";

const props = defineProps<{
  map: api.Beatmap
}>()
</script>

<template>
  <RouterLink :to="`/mapsets/${map.set_id}#${map.id}`">
    <SummaryCard class="map-card" :bg-img="`https://assets.ppy.sh/beatmaps/${map.set_id}/covers/cover@2x.jpg`">
      <MapThumbnail :map="map"/>

      <div class="map-card__body">
        <div class="map-card__title-line map-card--truncate">
          <span class="map-card__title">{{ map.title }}</span>
          <span class="map-card__artist"> by {{ map.artist }}</span>
        </div>

        <span class="map-card__diff-name">
          [<div class="map-card--truncate">
            <span class="map-card--truncate">{{ map.version }}</span>
          </div>]
        </span>

        <div class="map-card--secondary map-card--truncate">
          <!-- standard and catch map info (happens to be the same) -->
          <span v-if="map.mode == 0 || map.mode == 2">
            CS{{ map.cs }} AR{{ map.ar }} OD{{ map.od }} HP{{ map.hp }}
          </span>

          <!-- taiko map info -->
          <span v-else-if="map.mode == 1">
            OD{{ map.od }} HP{{ map.hp }}
          </span>

          <!-- mania map info -->
          <span v-else>
            {{ map.cs }}K OD{{ map.od }} HP{{ map.hp }}
          </span>

          @ {{ map.bpm.toFixed(0) }}bpm
        </div>
      </div>

      <div v-if="map.popularity" class="map-card__play-count">
        <span>{{ map.popularity }} players</span>
        <span class="map-card--secondary">with {{ map.passes }} scores</span>
      </div>

      <div v-else class="map-card__play-count">
        {{ map.passes }} scores
      </div>

    </SummaryCard>
  </RouterLink>
</template>

<style lang="scss" scoped>
.map-card {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.map-card__body {
  overflow: hidden;
  margin-right: auto;
}

.map-card--secondary, .map-card__artist {
  font-size: 0.9rem;
  color: var(--text-colour-secondary);
}

.map-card--truncate {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  flex-shrink: 2;
  min-width: 0;
}

.map-card__title {
  font-size: 1.1rem;
}

.map-card__diff-name {
  color: var(--text-colour-primary);
  display: flex;
  align-items: baseline;
}

.map-card__play-count {
  display: flex;
  flex-flow: column;
  font-size: 1.1rem;
  align-items: end;
  margin-right: 0.5rem;
}

@media screen and (max-width: 35em) {
  .map-card__body {
    font-size: 0.9rem;
  }

  .map-card__title {
    font-size: 1rem;
  }

  .map-card--secondary {
    display: none;
  }

  .map-card__play-count {
    font-size: 1rem;
  }
}
</style>
