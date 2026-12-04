import { Reactive, reactive } from "vue"
import TimeAgo from "javascript-time-ago"
import en from "javascript-time-ago/locale/en"

TimeAgo.addLocale(en)
export const timeAgo = new TimeAgo("en")

export interface ValidationStyle {
  confirm?: boolean
  error?: boolean
}

export interface InputState<T> {
  value: T | null
  confirmed: boolean
  errorMessage: string | null

  reset: () => void
  showError: (msg: string) => void
  getStyle: () => Record<string, boolean | undefined>
  clearStyle: () => void
  confirm: () => void
}

export function inputStateFactory<T>(initial: T | null = null): Reactive<InputState<T>> {
  let state: InputState<T> = {
    value: initial,
    confirmed: false,
    errorMessage: null,

    reset() {
      this.value = initial
      this.clearStyle()
    },

    showError(msg: string) {
      this.confirmed = false
      this.errorMessage = msg
    },

    getStyle() {
      return {
        "input--confirm": this.confirmed ? true : undefined,
        "input--error": this.errorMessage ? true : undefined,
      }
    },

    clearStyle() {
      this.confirmed = false
      this.errorMessage = null
    },

    confirm() {
      this.confirmed = true
    },
  }

  return reactive(state)
}

export function beatmapDuration(total_length_s: number) {
  let minutes = Math.floor(total_length_s / 60).toString()
  let seconds = (total_length_s % 60).toString().padStart(2, '0')

  return `${minutes}:${seconds}`
}
