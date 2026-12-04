<script setup lang="ts">
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome"
import { computed } from "vue"

import { auth } from "@/store.js"
import * as api from "@/api"

import Modal from "../Modal.vue"
import PlayerScoreSummaryCard from "./PlayerScoreSummaryCard.vue"

const BANCHOPY_API_URL = import.meta.env.VITE_BANCHOPY_API_URL
const SKRUNGLY_API_URL = import.meta.env.VITE_SKRUNGLY_API_URL

const props = defineProps<{ score?: api.Score }>()
const emit = defineEmits<{
  (e: "changePinState"): void
}>()

const modalOpen = defineModel<boolean>("open")
const canPin = computed(
  () => (auth.player && props.score && auth.player.id === props.score.userid) ?? false
)

async function togglePinnedStatus() {
  if (!canPin || !props.score) {
    return
  }

  const position = props.score.pinned ? 0 : 1

  await api.patch(`/scores/${props.score.id}`, { pinned: position })

  props.score.pinned = position
  emit("changePinState")
}
</script>

<template>
  <Modal :open="modalOpen && score !== undefined" @update:open="state => modalOpen = state">
    <div class="score-gallery" @click="() => modalOpen = false">
      <div class="score-gallery__image">
        <img
          v-if="score"
          :src="`${SKRUNGLY_API_URL}/scores/${score.id}/screen`"
          width="1920"
          height="1080"
          @click.stop
        />
      </div>

      <div @click.stop class="card score-gallery__card">
        <PlayerScoreSummaryCard :score="score"/>
      </div>

      <div v-if="score" @click.stop class="score-gallery__buttons text--shadow">
        <button v-if="canPin && !score.pinned" @click="togglePinnedStatus" class="button button--solid">
          <FontAwesomeIcon icon="fa-thumbtack"/>
        </button>

        <button v-else-if="canPin" @click="togglePinnedStatus" class="button button--solid">
          <FontAwesomeIcon icon="fa-thumbtack-slash"/>
        </button>

        <a class="button button--solid" :href="`${BANCHOPY_API_URL}/v1/get_replay?id=${score.id}`">
          <FontAwesomeIcon icon="fa-download"/>
        </a>

        <a class="button button--solid" :href="`${SKRUNGLY_API_URL}/scores/${score.id}/screen`">
          <FontAwesomeIcon icon="fa-camera"/>
        </a>
      </div>
    </div>
  </Modal>
</template>

<style lang="scss" scoped>
.score-gallery {
  display: flex;
  flex-flow: column;
  gap: var(--section-margin);
  align-items: center;

  // just found a number that looks ok
  max-width: 50rem;
  max-height: 100%;
}

.score-gallery__image {
  min-height: 0;
  height: auto;
  aspect-ratio: 16 / 9;
  max-width: 100%;
  margin-top: 5vh;

  background-color: hsla(0, 0%, 0%, 35%);
  border-radius: var(--border-radius);
}

.score-gallery__image img {
  max-width: 100%;
  height: auto;
  border-radius: var(--border-radius);
}

.score-gallery__card {
  width: 100%;
}

.score-gallery__buttons {
  display: flex;
  flex-flow: row wrap;
  gap: 1rem;
  justify-content: center;
  max-width: max-content;
}

.score-gallery__buttons .button {
  width: 6rem;
  display: flex;
  justify-content: center;
}

.score-gallery__buttons .svg-inline--fa {
  margin: 0rem;
}
</style>
