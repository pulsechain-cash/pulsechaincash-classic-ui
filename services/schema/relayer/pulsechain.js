import { addressType } from '@/constants'

const instanceSchema = ({ symbol, decimals, isToken = true }) => ({
  type: 'object',
  properties: {
    instanceAddress: {
      type: 'object',
      additionalProperties: addressType
    },
    ...(isToken ? { tokenAddress: addressType, symbol: { enum: [symbol] } } : {}),
    decimals: { enum: [decimals] }
  },
  required: isToken ? ['instanceAddress', 'tokenAddress', 'decimals'] : ['instanceAddress', 'decimals']
})

const statusSchema = {
  type: 'object',
  properties: {
    rewardAccount: addressType,
    instances: {
      type: 'object',
      properties: {
        pls: instanceSchema({ decimals: 18, isToken: false }),
        dai: instanceSchema({ symbol: 'pDAI', decimals: 18 }),
        usdc: instanceSchema({ symbol: 'USDC', decimals: 6 }),
        hex: instanceSchema({ symbol: 'HEX', decimals: 8 }),
        plsx: instanceSchema({ symbol: 'PLSX', decimals: 18 }),
        pcock: instanceSchema({ symbol: 'PCOCK', decimals: 18 })
      },
      required: ['pls']
    },
    gasPrices: {
      type: 'object',
      properties: {
        fast: { type: 'number' },
        additionalProperties: { type: 'number' }
      },
      required: ['fast']
    },
    netId: { type: 'integer' },
    tornadoServiceFee: { type: 'number', maximum: 20, minimum: 0 },
    latestBlock: { type: 'number' },
    version: { type: 'string' },
    health: {
      type: 'object',
      properties: {
        status: { const: 'true' },
        error: { type: 'string' }
      },
      required: ['status']
    },
    currentQueue: { type: 'number' }
  },
  required: ['rewardAccount', 'instances', 'netId', 'tornadoServiceFee', 'version', 'health']
}

export { statusSchema }
