<template>
  <div class="field">
    <div class="label">
      {{ $t('total') }}
    </div>
    <div class="withdraw-data">
      <div v-if="isTokenSelected" class="withdraw-data-item">
        {{ $t('noteBalance') }}
        <span>
          {{ formatAmount(selectedStatistic.amount) }}
          {{ currency }}
        </span>
      </div>
      <div v-if="withdrawType === 'relayer'" class="withdraw-data-item">
        {{ $t('relayerFee') }}
        <span data-test="label_relayer_fee"
          >{{ formatAmount(toDecimals(relayerFee, null, 6)) }} {{ currency }}</span
        >
      </div>
      <hr v-if="withdrawType === 'relayer'" />
      <div class="withdraw-data-item">
        {{ $t('tokensToReceive') }}
        <span data-test="label_tokens_to_receive">{{ formatAmount(total) }} {{ currency }}</span>
      </div>
    </div>
  </div>
</template>
<script>
import { mapState, mapGetters } from 'vuex'
import { decimalPlaces, formatAmount } from '@/utils'
const { toBN } = require('web3-utils')

export default {
  props: {
    currency: {
      type: String,
      default: 'ETH'
    },
    withdrawType: {
      type: String,
      default: 'wallet'
    },
    serviceFee: {
      type: Number,
      default: null
    }
  },
  computed: {
    ...mapState('application', ['selectedStatistic']),
    ...mapGetters('metamask', ['nativeCurrency']),
    ...mapGetters('token', ['toDecimals', 'fromDecimals']),
    relayerFee() {
      const { amount } = this.selectedStatistic
      const total = toBN(this.fromDecimals(amount.toString()))
      const fee = this.serviceFee || this.$store.state.relayer.selectedRelayer.tornadoServiceFee
      const decimalsPoint = decimalPlaces(fee)
      const roundDecimal = 10 ** decimalsPoint
      const aroundFee = toBN(parseInt(fee * roundDecimal, 10))
      return total.mul(aroundFee).div(toBN(roundDecimal * 100))
    },
    isTokenSelected() {
      return this.withdrawType === 'relayer' && this.selectedStatistic.currency !== this.nativeCurrency
    },
    total() {
      const { amount } = this.selectedStatistic
      let total = toBN(this.fromDecimals(amount.toString()))

      if (this.withdrawType === 'relayer') {
        total = total.sub(this.relayerFee)
      }

      return this.toDecimals(total, null, 6)
    }
  },
  methods: {
    formatAmount
  }
}
</script>
