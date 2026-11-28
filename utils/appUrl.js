export const APP_HOSTNAME = 'pulsechaincash.mypinata.cloud'
export const APP_ORIGIN = `https://${APP_HOSTNAME}`

// the CID changes every deploy, so reuse the one this page was loaded from instead of linking to the bare gateway root
export function getAppUrl() {
  if (typeof window === 'undefined') {
    return APP_ORIGIN
  }
  const [ipfsPathPrefix] = window.location.pathname.match(/^\/(?:ipfs|ipns)\/[^/]+/) || []
  return ipfsPathPrefix ? `${APP_ORIGIN}${ipfsPathPrefix}/` : APP_ORIGIN
}
