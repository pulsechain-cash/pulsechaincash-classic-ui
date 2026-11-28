/* eslint-disable no-console */
import { APP_HOSTNAME } from '@/utils/appUrl'

export default ({ store, isHMR, app }, inject) => {
  inject('isLoadedFromIPFS', main)
}
function main() {
  const whiteListedDomains = ['localhost:3000', 'localhost:3030']
  const APP_DOMAIN_REGEXP = /(^|\.)pulsechaincash\.com$/

  const NETLIFY_REGEXP = /deploy-preview-(\d+)--[\w-]+\.netlify\.app/

  if (
    NETLIFY_REGEXP.test(window.location.host) ||
    APP_DOMAIN_REGEXP.test(window.location.hostname) ||
    window.location.hostname === APP_HOSTNAME
  ) {
    return false
  } else if (!whiteListedDomains.includes(window.location.host)) {
    console.warn('The page has been loaded from ipfs.io. LocalStorage is disabled')
    return true
  }

  return false
}
