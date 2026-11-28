import BN from 'bignumber.js'

import { NETWORKS } from '@/constants'
import networkConfig from '@/networkConfig'

const { WC_PROJECT_ID } = process.env

const RECONNECT_TIME = 3600000 // 1 hour

// WalletConnect explorer ids of the wallets v1 suggested via mobileLinks: MetaMask, Trust Wallet, imToken
const RECOMMENDED_WALLET_IDS = [
  'c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96',
  '4622a2b2d6af1c9844944291e5e7351a6aa24cd7b23099efac1b2fd875da31a0',
  'ef333840daf915aafdc4a004525502d6d49d77bd9c65e0642dbaefb3c2893bef'
]

const getFirstRpcUrls = (acc, netId) => {
  const { rpcUrls } = networkConfig[`netId${netId}`]
  const [{ url }] = Object.values(rpcUrls)

  return { ...acc, [netId]: url }
}

const RPC = NETWORKS.reduce(getFirstRpcUrls, {})

// v2 keeps the session in its own storage, so one provider instance is shared until logout
let providerPromise = null

async function createProvider() {
  const { EthereumProvider } = await import('@walletconnect/ethereum-provider')
  const { origin } = window.location

  const provider = await EthereumProvider.init({
    projectId: WC_PROJECT_ID,
    chains: NETWORKS.map(Number),
    rpcMap: RPC,
    showQrModal: true,
    qrModalOptions: {
      explorerRecommendedWalletIds: RECOMMENDED_WALLET_IDS,
      // above the app's full-page loader (z-index 999), like the v1 QR modal
      themeVariables: { '--wcm-z-index': '10000' }
    },
    metadata: {
      name: 'Pulsechain Cash',
      description: 'Non-custodial Privacy Solution on PulseChain network',
      url: origin,
      icons: [`${origin}/favicon/android-chrome-192x192.png`]
    }
  })

  const prevConnection = localStorage.getItem('walletconnectTimeStamp')

  if (provider.session && new BN(Date.now()).minus(prevConnection).isGreaterThanOrEqualTo(RECONNECT_TIME)) {
    await provider.disconnect()
  }

  provider.injectedRequest = () => provider.enable()

  return provider
}

const walletConnectConnector = async () => {
  try {
    if (!providerPromise) {
      providerPromise = createProvider()
    }

    const provider = await providerPromise

    localStorage.setItem('walletconnectTimeStamp', Date.now())
    return provider
  } catch (err) {
    providerPromise = null
    console.error(err)
    throw new Error(`WalletConnect error: ${err.message}`)
  }
}

export function resetWalletConnect() {
  providerPromise = null
}

export default walletConnectConnector
