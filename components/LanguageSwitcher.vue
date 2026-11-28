<template>
  <b-dropdown
    v-model="$i18n.locale"
    class="dropdown-langs"
    position="is-bottom-left"
    aria-role="list"
    data-test="language_switcher"
    @change="langChange"
    @click.native="keepNavbarOpen"
  >
    <b-button slot="trigger" type="is-icon">
      <FlagIcon :code="$i18n.locale" :class="'is-active-locale-' + $i18n.locale" />
    </b-button>

    <b-dropdown-item v-for="locale in locales" :key="locale" :value="locale" aria-role="listitem">
      <FlagIcon :code="locale" />
      {{ printLang(locale) }}
    </b-dropdown-item>
  </b-dropdown>
</template>

<script>
import { FlagIcon } from '@/components/icons'
import { LOCALES_NAMES } from '@/constants'

export default {
  components: {
    FlagIcon
  },
  computed: {
    locales() {
      return this.$i18n.availableLocales
    }
  },
  methods: {
    // b-navbar-item closes the burger menu on any click whose target isn't a div/span/input,
    // which hides this dropdown on mobile before it can open. Let backdrop taps through so
    // Buefy's document-level click-outside still closes the mobile modal.
    keepNavbarOpen(event) {
      if (!event.target.classList.contains('background')) {
        event.stopPropagation()
      }
    },
    langChange(lang) {
      localStorage.setItem('lang', lang)

      if (lang === 'zh') {
        lang += '-cn'
      }

      this.$moment.locale(lang)
      this.$numbro.setLanguage(LOCALES_NAMES[lang])
    },
    printLang(lang) {
      return (lang === 'zh' ? 'cn' : lang).toUpperCase()
    }
  }
}
</script>
