import networkConfig from '@/networkConfig'

export const CHAIN_IDS = Object.keys(networkConfig)

export const NETWORKS = CHAIN_IDS.map((i) => i.replace('netId', ''))

export const LOCALES_NAMES = {
  en: 'en-US',
  es: 'es-ES',
  'zh-cn': 'zh-CN',
  ru: 'ru-RU',
  tr: 'tr-TR',
  uk: 'uk-UA',
  fr: 'fr-FR'
}
export const SECOND = 1000
export const ROUNDING_PRECISION = 0.0001

const DEPOSIT = 'deposit'
const WITHDRAWAL = 'withdrawal'

export const eventsType = {
  DEPOSIT,
  WITHDRAWAL
}

export const CONTRACT_INSTANCES = ['1000000', '10000000', '100000000', '1000000000']

export const INDEX_DB_ERROR = 'A mutation operation was attempted on a database that did not allow mutations.'

export const GAS_PRICES = ['low', 'standard', 'fast']

export const addressType = { type: 'string', pattern: '^0x[a-fA-F0-9]{40}$' }

// TODO auto update in yarn updateCache
export const cachedEventsLength = {
  pulsechain: {
    // 0 until static/events/encrypted_notes_369.json.zip is generated (scripts/updateEncryptedEvents.js)
    ENCRYPTED_NOTES: 0
  }
}

export const PROVIDERS = {
  walletConnect: {
    name: 'WalletConnect',
    isPartialSupport: true,
    listener: 'walletConnectSocketListener'
  },
  metamask: {
    name: 'Browser Wallet',
    isPartialSupport: false
  },
  generic: {
    name: 'Web3 Wallet',
    isPartialSupport: true
  },
  mobileWallet: {
    name: 'Wallet',
    isPartialSupport: true
  }
}

export const trees = {
  PARTS_COUNT: 4,
  LEVELS: 20 // const from contract
}

export const CHUNK_COUNT_PER_BATCH_REQUEST = 200

// eth_getLogs block range limit of the strictest PulseChain RPC (publicnode)
export const BLOCK_RANGE_PER_REQUEST = 50000

// netIds that ship static event zips in static/events (scripts/updateEvents.js)
export const NETWORKS_WITH_EVENTS_CACHE = []

// netIds that ship static merkle tree + bloom zips for the native pools in static/trees (scripts/updateTree.js)
export const NETWORKS_WITH_TREE_CACHE = []
