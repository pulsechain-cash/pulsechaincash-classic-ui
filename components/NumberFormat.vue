<template>
  <span class="is-uppercase">{{ num }}</span>
</template>

<script>
import { ROUNDING_PRECISION } from '@/constants'
import { formatAmount } from '@/utils'

export default {
  props: {
    value: {
      type: [Number, String],
      default: 0
    },
    format: {
      type: Object,
      default: () => {
        return {
          mantissa: 5
        }
      }
    }
  },
  data() {
    return {
      num: 0
    }
  },
  watch: {
    '$i18n.locale'(lang, oldLang) {
      if (lang !== oldLang) {
        this.render()
      }
    },
    value(value, oldvalue) {
      if (value !== oldvalue) {
        this.render()
      }
    }
  },
  mounted() {
    this.render()
  },
  methods: {
    render() {
      if (Number(this.value) <= Number(ROUNDING_PRECISION) && Number(this.value) > 0) {
        this.num = '~0.0001'
        return
      }
      this.num = formatAmount(this.value, this.format.mantissa)
    }
  }
}
</script>
