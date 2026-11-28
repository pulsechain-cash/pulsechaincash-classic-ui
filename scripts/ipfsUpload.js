// debug
// date +%s > dist/index.html & node ipfsUpload.js

// DOTENV_PATH picks the environment file, e.g. .env.prod
require('dotenv').config({ path: process.env.DOTENV_PATH || '.env' })
const fs = require('fs')
const axios = require('axios')
const FormData = require('form-data')
const recursive = require('recursive-fs')
const basePathConverter = require('base-path-converter')

// it's dangerous to set MAX_PINS to 1
const MAX_PINS = 5

const baseUrl = `https://api.pinata.cloud`
const src = process.argv[2] || './dist'
// kept as-is so cleanup still matches pins uploaded under this name
const pinName = 'pulsechain-cash-production'
// v3 Files API has no folder upload, so the site goes through /pinning/pinFileToIPFS with JWT auth
const gateway = process.env.PINATA_GATEWAY || 'https://gateway.pinata.cloud'
if (!process.env.PINATA_JWT) {
  console.log('PINATA_JWT is not set')
  process.exit(1)
}
const headers = { Authorization: `Bearer ${process.env.PINATA_JWT}` }

async function removeOldPins() {
  const maxPins = MAX_PINS - 1

  const res = await axios.get(`${baseUrl}/data/pinList`, {
    params: { pageOffset: maxPins, status: 'pinned', 'metadata[name]': pinName },
    headers
  })

  const { count, rows } = res.data

  if (count && count > maxPins) {
    for (const { ipfs_pin_hash: ipfsPinHash } of rows) {
      await axios.delete(`${baseUrl}/pinning/unpin/${ipfsPinHash}`, {
        headers
      })
      console.log(`Successfully removed pin: ${ipfsPinHash}`)
    }
  }
}

async function pinBuild() {
  console.log('Make sure you have latest build. Run `npm run generate` if necessary.')
  const { files } = await recursive.readdirr(src)
  const data = new FormData()
  data.append('pinataMetadata', JSON.stringify({ name: pinName }))
  data.append('pinataOptions', JSON.stringify({ cidVersion: 1 }))
  files.forEach((file) => {
    // for each file stream, we need to include the correct relative file path
    data.append(`file`, fs.createReadStream(file), {
      filepath: basePathConverter(src, file)
    })
  })

  const res = await axios.post(`${baseUrl}/pinning/pinFileToIPFS`, data, {
    maxContentLength: 'Infinity', // this is needed to prevent axios from erroring out with large directories
    headers: {
      'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
      ...headers
    }
  })

  const ipfsHash = res.data.IpfsHash

  console.log(`Your site is ready! IPFS hash: ${ipfsHash}`)
  console.log(`output for github-actions:`)
  console.log(`::set-output name=ipfs_hash::${ipfsHash}`)
  // trailing slash matters: ./_nuxt/ resolves against it
  console.log(`${gateway}/ipfs/${ipfsHash}/`)
}

async function main() {
  await removeOldPins()
  await pinBuild()
}

main().catch((e) => {
  console.log(e)
  process.exit(1)
})
