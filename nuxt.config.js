import { execSync } from 'child_process'
import webpack from 'webpack'
import pkg from './package.json'

// Priority: explicit APP_VERSION > CI tag > nearest git tag (+commits-sha, -dirty) > package.json
const resolveAppVersion = () => {
  const fromEnv = process.env.APP_VERSION || process.env.CI_COMMIT_TAG
  if (fromEnv) return fromEnv
  try {
    return execSync('git describe --tags --always --dirty', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch (e) {
    return `v${pkg.version}`
  }
}
const APP_VERSION = resolveAppVersion()

const hooks = (nuxtConfig) => ({
  'generate:page': (page) => {
    page.html = modifyHtml(page.html)
  },
  'render:route': (url, page, { req, res }) => {
    page.html = modifyHtml(page.html)
  }
})

let hasSourceMaps = '#source-map'
if (process.env.NODE_ENV !== 'development') {
  // eslint-disable-next-line no-console
  console.log('NODE_ENV', process.env.NODE_ENV)
  hasSourceMaps = false
}

const RELAYER_HOST = process.env.RELAYER_HOST

const GRAPH_URL = process.env.GRAPH_URL

const modifyHtml = (html) => {
  return html.replace(/data-n-head=""|data-n-head="true"/g, '')
}

export default {
  target: 'static',
  ssr: false,
  server: {
    port: 3030
  },
  /*
   ** Headers of the page
   */
  generate: {
    concurrency: 1,
    fallback: true
  },
  head: {
    title: 'Pulsechain Cash',
    meta: [
      { charset: 'utf-8' },
      {
        'http-equiv': 'Content-Security-Policy',
        content:
          "img-src 'self' data: https://explorer-api.walletconnect.com;font-src data:;style-src 'self' 'unsafe-inline';connect-src *;script-src 'self' 'unsafe-eval' 'unsafe-inline';default-src 'self';object-src 'none';base-uri 'none';upgrade-insecure-requests;child-src blob:;frame-src https://verify.walletconnect.com https://verify.walletconnect.org;worker-src blob:;"
      },
      {
        name: 'Referer-Policy',
        content: 'no-referrer'
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'
      },
      { name: 'theme-color', content: '#000403' },
      {
        hid: 'og:title',
        property: 'og:title',
        content: 'Pulsechain Cash'
      },
      {
        hid: 'og:description',
        property: 'og:description',
        content: 'Non-custodial, trustless, serverless, private transactions on PulseChain network'
      },
      {
        hid: 'og:url',
        property: 'og:url',
        content: 'https://pulsechaincash.com'
      },
      {
        hid: 'og:type',
        property: 'og:type',
        content: 'website'
      },
      {
        hid: 'og:site_name',
        property: 'og:site_name',
        content: 'Pulsechain Cash'
      },
      {
        hid: 'og:image',
        property: 'og:image',
        content: 'https://pulsechaincash.com/static/tw.jpg'
      },
      {
        hid: 'twitter:card',
        name: 'twitter:card',
        content: 'summary_large_image'
      },
      {
        hid: 'description',
        name: 'description',
        content: 'Non-custodial, trustless, serverless, private transactions on PulseChain network'
      },
      {
        hid: 'keywords',
        name: 'keywords',
        content:
          'PulseChain, Pulsechain Cash, PLS, privacy, non-custodial, dapp, smart contract, decentralized, zksnark, zero knowledge'
      }
    ],
    link: [
      { rel: 'manifest', href: 'https://pulsechaincash.com/static/manifest.json' },
      {
        rel: 'shortcut icon',
        type: 'image/x-icon',
        href: 'https://pulsechaincash.com/static/favicon/favicon.ico'
      },
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: 'https://pulsechaincash.com/static/favicon/apple-touch-icon.png'
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: 'https://pulsechaincash.com/static/favicon/favicon-32x32.png'
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        href: 'https://pulsechaincash.com/static/favicon/favicon-16x16.png'
      }
    ]
  },
  /*
   ** Customize the progress-bar color
   */
  loading: { color: '#94febf', height: '5px', duration: 5000 },
  /*
   ** Global CSS
   */
  css: ['@/assets/styles/app.scss'],

  /*
   ** Plugins to load before mounting the App
   */
  plugins: [
    '~/plugins/ipfs.js',
    { src: '~plugins/clipboard', ssr: false },
    { src: '~plugins/detectIPFS', ssr: false },
    { src: '~plugins/localStorage', ssr: false },
    { src: '~plugins/preventMultitabs', ssr: false },
    { src: '~plugins/idb', ssr: false },
    { src: '~plugins/vidle', ssr: false },
    { src: '~plugins/sessionStorage', ssr: false },
    '~plugins/numbro/numbro',
    '~/plugins/i18n.js'
  ],
  /*
   ** Nuxt.js modules
   */
  modules: [
    // Doc: https://buefy.github.io/#/documentation
    [
      'nuxt-buefy',
      {
        css: false,
        materialDesignIcons: false,
        defaultIconPack: 'trnd',
        defaultModalCanCancel: ['escape', 'button', 'outside'],
        defaultProgrammaticPromise: true,
        customIconPacks: {
          trnd: {
            sizes: {
              default: 'trnd-24px',
              'is-small': null,
              'is-medium': 'trnd-36px',
              'is-large': 'trnd-48px'
            },
            iconPrefix: 'trnd-'
          }
        }
      }
    ],
    '@nuxtjs/eslint-module',
    'nuxt-web3-provider'
  ],
  router: {
    // hash routes keep the browser on /ipfs/<CID>/ — path-based gateways (Pinata) have no SPA fallback
    mode: 'hash',
    ...(process.env.NODE_ENV === 'production' && { base: './' }),
    linkActiveClass: '',
    linkExactActiveClass: 'is-active'
  },
  hooks: hooks(this),
  /*
   ** Build configuration
   */
  build: {
    // relative so index.html loads scripts from /ipfs/<CID>/_nuxt/ instead of the gateway root; plugins/ipfs.js fixes lazy chunks
    ...(process.env.NODE_ENV === 'production' && { publicPath: './_nuxt/' }),
    // WalletConnect v2 ships ES2020+ (optional chaining, ??) that webpack 4 cannot parse
    transpile: [/^[\\/]@walletconnect[\\/]/, /^[\\/]unstorage[\\/]/],
    /*
     ** You can extend webpack config here
     */
    extend(config, ctx) {
      if (ctx.isClient) {
        config.devtool = hasSourceMaps
      }
      config.module.rules.push({
        test: /\.bin$/,
        use: 'arraybuffer-loader'
      })
    },
    plugins: [
      new webpack.IgnorePlugin(/worker_threads/),
      new webpack.DefinePlugin({
        'process.env': JSON.stringify({
          WC_PROJECT_ID: process.env.WC_PROJECT_ID,
          OLD_STORE_NAME: process.env.OLD_STORE_NAME,
          STORE_NAME: process.env.STORE_NAME,
          APP_ENV: process.env.APP_ENV,
          RELAYER_HOST,
          APP_VERSION,
          GRAPH_URL
        })
      })
    ],
    html: {
      minify: {
        collapseWhitespace: true, // as @dario30186 mentioned
        removeComments: true // 👈 add this line
      }
    },
    loaders: {
      fontUrl: { limit: 25000 },
      imgUrl: { limit: 15000 }
    },
    splitChunks: {
      layouts: false,
      pages: false,
      commons: false
    }
  },
  buildModules: [
    [
      '@nuxtjs/moment',
      {
        defaultLocale: 'en',
        locales: ['ru', 'zh-cn', 'fr', 'es', 'tr', 'uk']
      }
    ]
  ],

  provider: {
    rpcUrl: 'https://rpc.pulsechain.com'
  },

  // todo make custom loading page
  loadingIndicator: {
    name: 'circle',
    color: '#94febf',
    background: '#000'
  }
}
