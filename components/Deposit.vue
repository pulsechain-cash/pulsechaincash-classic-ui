<template>
  <b-tab-item :label="$t('deposit')" header-class="button_tab_deposit">
    <fieldset>
      <b-field :label="$t('token')" data-test="token_list_dropdown">
        <b-dropdown v-model="selectedToken" expanded aria-role="list">
          <div slot="trigger" class="control">
            <div class="input">
              <span>{{ selectedCurrency }}</span>
            </div>
          </div>
          <b-dropdown-item
            v-for="(token, key) in tokens"
            :key="key"
            aria-role="listitem"
            :value="key"
            :data-test="token.dataTest"
          >
            {{ token.symbol }}
          </b-dropdown-item>
        </b-dropdown>
      </b-field>
      <b-field>
        <template slot="label">
          {{ $t('amount') }}
          <b-tooltip :label="$t('amountTooltip')" size="is-small" position="is-right" multilined>
            <button class="button is-primary has-icon">
              <span class="icon icon-info" data-test="choose_amount_info"></span>
            </button>
          </b-tooltip>
        </template>
        <b-steps
          v-model="currentStep"
          size="is-small"
          :has-navigation="false"
          :mobile-mode="null"
          :class="{ 'is-compact-labels': isCompactLabels }"
          @input="changeAmount"
        >
          <template v-for="({ amount, address }, key) in amounts">
            <b-step-item
              :key="key"
              :label="shortenAmount(amount)"
              :clickable="address !== ''"
              :header-class="`token-${selectedToken}-${amount}`"
            ></b-step-item>
          </template>
        </b-steps>
      </b-field>
    </fieldset>
    <connect-button v-if="!isLoggedIn" type="is-primary is-fullwidth" data-test="button_connect" />
    <b-button
      v-else
      type="is-primary is-fullwidth"
      :loading="isDepositBtnClicked"
      data-test="button_deposit"
      @click="onDeposit"
    >
      {{ $t('depositButton') }}
    </b-button>
  </b-tab-item>
</template>
<script>
/* eslint-disable no-console */
import { mapGetters } from 'vuex'

import ApproveModalBox from '@/components/ApproveModalBox'
import BalanceModalBox from '@/components/BalanceModalBox'
import DepositModalBox from '@/components/DepositModalBox'

import { ConnectButton } from '@/components/web3Connect'
import { formatAmount, _debounce } from '@/utils'

export default {
  components: {
    ConnectButton
  },
  data() {
    return {
      currentStep: 0,
      amounts: [],
      isCompactLabels: false,
      isDepositBtnClicked: false,
      isDepositModalOpened: false
    }
  },
  computed: {
    ...mapGetters('token', ['isSufficientAllowance', 'isSufficientBalance']),
    ...mapGetters('metamask', ['networkConfig', 'netId', 'isLoggedIn', 'nativeCurrency']),
    ...mapGetters('application', ['selectedCurrency']),
    selectedAmount: {
      get() {
        return this.$store.state.application.selectedInstance.amount
      },
      set(selectedAmount) {
        const currency = this.selectedToken
        const amount = selectedAmount
        this.$store.commit('application/SET_SELECTED_INSTANCE', { currency, amount })
        this.$store.dispatch('application/setAndUpdateStatistic', { currency, amount })
      }
    },
    tokens() {
      return Object.keys(this.networkConfig.tokens).reduce((acc, curr) => {
        const item = this.networkConfig.tokens[curr]
        acc[curr] = {
          ...item,
          dataTest: `token_list_${item.symbol.toLowerCase()}`
        }
        return acc
      }, {})
    },
    selectedToken: {
      get() {
        return this.$store.state.application.selectedInstance.currency
      },
      set(selectedToken) {
        this.currentStep = 0
        const currency = selectedToken
        const amount = this.sortAmounts(currency)[0].amount
        this.$store.commit('application/SET_SELECTED_INSTANCE', { currency, amount })
        this.$store.dispatch('application/setAndUpdateStatistic', { currency, amount })
      }
    }
  },
  watch: {
    netId: {
      handler(netId) {
        this.sortAmounts()
      }
    },
    amounts() {
      this.fitLabels()
    },
    '$i18n.locale'() {
      this.fitLabels()
    }
  },
  beforeMount() {
    this.sortAmounts()
  },
  mounted() {
    this.onResize = _debounce(this.fitLabels, 150)
    window.addEventListener('resize', this.onResize)
    this.fitLabels()
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.onResize)
  },
  methods: {
    shortenAmount(n) {
      const value = this.isCompactLabels ? this.$n(n, 'compact') : formatAmount(n)
      return `${value} ${this.tokens[this.selectedToken].symbol}`
    },
    // full "1,000,000,000 PLS" labels don't fit narrow cards; fall back to "1B PLS" for all steps
    async fitLabels() {
      this.isCompactLabels = false
      await this.$nextTick()
      const titles = this.$el.querySelectorAll('.step-title')
      this.isCompactLabels = Array.from(titles).some((title) => title.scrollWidth > title.clientWidth)
    },
    changeAmount(i) {
      this.selectedAmount = Number(this.amounts[i].amount)
    },
    sortAmounts(currency = this.selectedToken) {
      this.amounts = Object.entries(this.tokens[currency].instanceAddress)
        .sort((a, b) => {
          return a[0] - b[0]
        })
        .map(([amount, address]) => {
          return { amount: Number(amount), address }
        })
      return this.amounts
    },
    openDepositModal() {
      this.$store.dispatch('application/prepareDeposit', {
        prefix: `pulsechaincash-${this.selectedToken}-${this.selectedAmount}-${this.netId}`
      })
      const depositModal = this.$buefy.modal.open({
        parent: this,
        component: DepositModalBox,
        hasModalCard: true,
        width: 440,
        customClass: 'is-pinned',
        canCancel: false
      })
      depositModal.$on('close', () => {
        this.isDepositModalOpened = false
      })
    },
    getDepositContext() {
      return {
        ethAccount: this.$store.state.metamask.ethAccount,
        netId: this.netId,
        currency: this.selectedToken,
        amount: this.selectedAmount
      }
    },
    isSameDepositContext(context) {
      const current = this.getDepositContext()
      return Object.keys(context).every((key) => String(context[key]) === String(current[key]))
    },
    notify(title, type = 'danger') {
      this.$store.dispatch('notice/addNoticeWithInterval', {
        notice: { title, type },
        interval: 5000
      })
    },
    // the read RPC can lag behind the node the wallet broadcast to
    async waitForAllowance(attempts = 10, delay = 1500) {
      for (let i = 0; i < attempts; i++) {
        await this.$store.dispatch('token/fetchTokenAllowance')
        if (this.isSufficientAllowance) {
          return true
        }
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
      return false
    },
    async continueAfterApproval(context) {
      if (!this.isSameDepositContext(context)) {
        this.notify('approvalContextChanged', 'warning')
        return
      }
      this.isDepositBtnClicked = true
      this.$store.dispatch('loading/enable', { message: this.$t('loading') })
      try {
        const isAllowed = await this.waitForAllowance()
        if (!this.isSameDepositContext(context)) {
          this.notify('approvalContextChanged', 'warning')
          return
        }
        if (!isAllowed) {
          this.notify('allowanceNotUpdated', 'warning')
          return
        }
        await this.$store.dispatch('token/fetchTokenBalance')
        await this.$store.dispatch('metamask/updateAccountBalance')
        if (!this.isSufficientBalance) {
          this.openBalanceModal()
          return
        }
        if (!this.isDepositModalOpened) {
          this.isDepositModalOpened = true
          this.openDepositModal()
        }
      } finally {
        this.$store.dispatch('loading/disable')
        this.isDepositBtnClicked = false
      }
    },
    openBalanceModal() {
      this.$buefy.modal.open({
        parent: this,
        component: BalanceModalBox,
        hasModalCard: true,
        width: 440
      })
    },
    async onDeposit() {
      this.isDepositBtnClicked = true
      await this.$store.dispatch('token/fetchTokenAllowance', {}, { root: true })
      await this.$store.dispatch('token/fetchTokenBalance', {}, { root: true })
      await this.$store.dispatch('metamask/updateAccountBalance')
      if (!this.isSufficientBalance) {
        this.openBalanceModal()
      } else if (this.isSufficientAllowance || this.selectedToken === this.nativeCurrency) {
        this.openDepositModal()
      } else {
        const context = this.getDepositContext()
        this.$buefy.modal.open({
          parent: this,
          component: ApproveModalBox,
          hasModalCard: true,
          width: 440,
          events: {
            approved: () => this.continueAfterApproval(context)
          }
        })
      }
      this.isDepositBtnClicked = false
    }
  }
}
</script>
