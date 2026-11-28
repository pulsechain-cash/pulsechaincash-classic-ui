<template>
  <div class="has-text-centered">
    <ErrorIcon :is404="statusCode === 404" />
    <h1 class="title is-1">{{ $t('errorPage.title') }}</h1>
    <p class="p mb-6">{{ $t('errorPage.description') }}</p>
    <b-button type="is-primary" icon-left="logo" outlined @click="handleRedirect">{{
      $t('errorPage.button')
    }}</b-button>
  </div>
</template>
<script>
import { ErrorIcon } from '@/components/icons'

export default {
  name: 'ErrorPage',
  components: {
    ErrorIcon
  },
  props: {
    error: {
      type: Object,
      default: null
    }
  },
  computed: {
    statusCode() {
      return this.error?.statusCode || 404
    }
  },
  methods: {
    handleRedirect() {
      this.$router.push('/')
    }
  },
  head() {
    return {
      bodyAttrs: {
        class: 'is-centered-main-content'
      }
    }
  }
}
</script>

<style scoped>
.p {
  max-width: 560px;
  margin: 0 auto;
}
</style>
