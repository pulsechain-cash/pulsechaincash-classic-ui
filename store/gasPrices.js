/* eslint-disable no-console */
import { toHex, toWei, fromWei, toBN } from 'web3-utils'
import { GasPriceOracle } from 'gas-price-oracle'

export const state = () => {
  return {
    gasParams: {}
  }
}

export const getters = {
  oracle: (state, getters, rootState, rootGetters) => {
    const netId = Number(rootGetters['metamask/netId'])
    const { gasPrices } = rootGetters['metamask/networkConfig']

    return new GasPriceOracle({
      chainId: netId,
      defaultRpc: rootGetters['settings/currentRpc'].url,
      defaultFallbackGasPrices: gasPrices
    })
  },
  getGasParams: (state) => {
    return state.gasParams
  },
  gasPrice: (state, getters) => {
    const { gasPrice, maxFeePerGas } = getters.getGasParams
    return toHex(maxFeePerGas || gasPrice)
  },
  gasPriceInGwei: (state, getters) => {
    return fromWei(getters.gasPrice, 'gwei')
  }
}

export const mutations = {
  SAVE_GAS_PARAMS(state, payload) {
    state.gasParams = payload
  }
}

export const actions = {
  async fetchGasPrice({ getters, dispatch, commit, rootGetters }) {
    const { pollInterval } = rootGetters['metamask/networkConfig']

    try {
      const txGasParams = await getters.oracle.getTxGasParams({ isLegacy: false })

      // The oracle returns maxFee = baseFee + tip with no headroom, so any base fee rise leaves the tx
      // pending indefinitely. Unused maxFee is refunded, so doubling it costs nothing.
      if (txGasParams.maxFeePerGas) {
        txGasParams.maxFeePerGas = toHex(toBN(txGasParams.maxFeePerGas).muln(2))
      }

      commit('SAVE_GAS_PARAMS', txGasParams)
    } catch (e) {
      console.error('fetchGasPrice', e)
    } finally {
      setTimeout(() => dispatch('fetchGasPrice'), 1000 * pollInterval)
    }
  },
  setDefault({ commit, rootGetters }) {
    const { gasPrices } = rootGetters['metamask/networkConfig']
    // networkConfig gasPrices are in gwei
    if (gasPrices?.fast) {
      commit('SAVE_GAS_PARAMS', { gasPrice: toHex(toWei(String(gasPrices.fast), 'gwei')) })
    }
  }
}
