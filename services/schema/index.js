import { toBN } from 'web3-utils'

import relayerSchemas from './relayer'

const Ajv = require('ajv')
const ajv = new Ajv({ allErrors: true, schemas: relayerSchemas })

ajv.addKeyword('BN', {
  validate: (schema, data) => {
    try {
      toBN(data)
      return true
    } catch (e) {
      return false
    }
  },
  errors: true
})

function getRelayerValidateFunction() {
  return ajv.getSchema('pulsechainRelayer')
}

export default {
  getRelayerValidateFunction
}
