/* eslint-disable no-console */
import Jszip from 'jszip'
import axios from 'axios'

import { detectMob } from '@/utils'

const groth16 = require('websnark/src/groth16')
const jszip = new Jszip()

function buildGroth16() {
  const isMobile = detectMob()
  const wasmMemory = isMobile ? 1000 : 2000
  return groth16({ wasmInitialMemory: wasmMemory })
}

async function getTornadoKeys(getProgress) {
  try {
    const keys = await Promise.all([
      download({ name: 'tornado.json.zip', contentType: 'string' }),
      download({ name: 'tornadoProvingKey.bin.zip', contentType: 'arraybuffer', getProgress })
    ])
    return { circuit: JSON.parse(keys[0]), provingKey: keys[1] }
  } catch (err) {
    throw err
  }
}

function fetchFile({ url, name, getProgress }) {
  return axios.get(`${url}/${name}`, {
    responseType: 'blob',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    onDownloadProgress: (progressEvent) => {
      if (typeof getProgress === 'function') {
        const progress = Math.round((progressEvent.loaded * 100) / 9626311)
        getProgress(progress)
      }
    }
  })
}
/**
 * Function to download
 * @param {*} name filename
 * @param {'base64'|'string'|'binarystring'|'text'|'blob'|'uint8array'|'arraybuffer'|'array'|'nodebuffer'} contentType type of the content.
 * @param getProgress function
 */
async function download({ name, contentType, getProgress, eventName = 'events' }) {
  try {
    // eslint-disable-next-line no-undef
    const prefix = __webpack_public_path__.slice(0, -7)
    const response = await fetchFile({ getProgress, url: prefix, name })

    const zip = await jszip.loadAsync(response.data)
    const file = zip.file(name.replace(`${eventName}/`, '').slice(0, -4))

    const content = await file.async(contentType)

    return content
  } catch (err) {
    throw err
  }
}

export { getTornadoKeys, buildGroth16, download }
