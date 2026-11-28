import { BigNumber as BN } from 'bignumber.js'

// return the number of decimal places of the value
export function decimalPlaces(value) {
  return new BN(value).dp()
}

const AMOUNT_FORMAT = { groupSeparator: ',', groupSize: 3, decimalSeparator: '.' }

// display-only: string/BN based so large values and decimals are never rounded through floats
export function formatAmount(value, maxDecimals) {
  if (value === null || value === undefined || value === '') {
    return value
  }
  const bn = new BN(value.toString())
  if (!bn.isFinite()) {
    return value
  }
  const rounded = maxDecimals === undefined ? bn : bn.decimalPlaces(maxDecimals, BN.ROUND_DOWN)
  return rounded.toFormat(AMOUNT_FORMAT)
}
