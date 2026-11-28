// Pools not deployed yet keep an empty address (the amount step stays unclickable, like before);
// a token is listed only once at least one of its pools has an address.
const withDeployedPools = (tokens) =>
  Object.fromEntries(
    Object.entries(tokens).filter(([, { instanceAddress }]) => Object.values(instanceAddress).some(Boolean))
  )

const deployment = {
  deployedBlock: 28066065,
  encryptedNotesBlock: 28068108,
  routerContract: '0x232d1CcF588F1afCf215826aFc2E7407946b9086',
  instances: {
    pls: {
      '1000000': '0x1F84BefbF777fc0E106a51f2947cf09B6834474f',
      '10000000': '0x6Aafe506ABa3B25F0acd936C4dd9E9184D3EBB27',
      '100000000': '0xb23E15E4F73fb02be39Fa2Dda53dfbED9AA19aDD',
      '1000000000': '0xD51D6c6049394916b9f96ab5c7dfE1C7bf8b8f73'
    },
    pdai: {
      '100000': '0x57E5e7F2B193D41721d971Bb4a2D3694794B842B',
      '1000000': '0x74C0Ba3d39dbf35aFdc0CBc580f453Fd2e5f8D48',
      '10000000': '0x6f0D962347E6F0E219A63F4804F800e54F043c54',
      '100000000': '0xFB12106F34AD7cDc68FaaC5471A84864eDE61728'
    },
    usdc: {
      '100': '0x9758f7c7F640241d7F25F5B7cb4853C588A03548',
      '1000': '0x0174f0744EFA29bbdA956df6d70DDaAb7543dA3D',
      '10000': '0x61f2F48F37A237385887581b4C787734dA05a09A',
      '100000': '0x78675adDe0686221a1c38B7D1206b421AFaCAc0b'
    },
    hex: {
      '10000': '0x8BFDE560c99F212680f246476E4cF1Ed632cA3aC',
      '100000': '0x1413d2Ae4D26764800C14656Fc8de2679830c676',
      '1000000': '0x43EEa8603f71094bd574b803a390484d384E8Ca4',
      '10000000': '0xD23421fEEDcc538E8dCCacfccD04C4e6727FC51D'
    },
    plsx: {
      '10000000': '0xB18f55B8Ae3BC87103a567E61b00188C7A251d9E',
      '100000000': '0x31FD8a14731E73B47D17b8a9b46615168494Fe2f'
    },
    pcock: {
      '1000': '0xeEeB0aF9629c2DBC756915f867148FC5497c9DaC',
      '10000': '0x61f0b6DF956b9411cC468595DFf4C434158D974F',
      '100000': '0x00c301bAb2664e655De27f1bbC110095a0C7864C'
    }
  }
}

export default {
  netId369: {
    rpcCallRetryAttempt: 15,
    gasPrices: {
      instant: 1000000,
      fast: 750000,
      standard: 600000,
      low: 500000
    },
    nativeCurrency: 'pls',
    currencyName: 'PLS',
    explorerUrl: {
      tx: 'https://ipfs.scan.pulsechain.com/tx/',
      address: 'https://ipfs.scan.pulsechain.com/address/',
      block: 'https://ipfs.scan.pulsechain.com/block/'
    },
    merkleTreeHeight: 20,
    emptyElement: '21663839004416932945382355908790599225266501822907911457504978515578255421292',
    networkName: 'PulseChain',
    deployedBlock: deployment.deployedBlock,
    rpcUrls: {
      pulsechain: {
        name: 'PulseChain RPC',
        url: 'https://rpc.pulsechain.com'
      },
      publicnode: {
        name: 'PublicNode',
        url: 'https://pulsechain-rpc.publicnode.com'
      },
      degenprotocol: {
        name: 'Degen Protocol',
        url: 'https://rpc.degenprotocol.io'
      },
      pulseheartbeat: {
        name: 'PulseHeartbeat',
        url: 'https://rpc.pulseheartbeat.com'
      }
    },
    // the mainnet Echoer inherited at the PulseChain fork (deployed at block 11842486)
    echoContractAccount: '0x9B27DD5Bb15d42DC224FCD0B7caEbBe16161Df42',
    tokens: withDeployedPools({
      pls: {
        instanceAddress: deployment.instances.pls,
        symbol: 'PLS',
        decimals: 18
      },
      pdai: {
        instanceAddress: deployment.instances.pdai,
        tokenAddress: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
        symbol: 'pDAI',
        decimals: 18
      },
      usdc: {
        instanceAddress: deployment.instances.usdc,
        tokenAddress: '0x15D38573d2feeb82e7ad5187aB8c1D52810B1f07',
        symbol: 'USDC',
        decimals: 6
      },
      hex: {
        instanceAddress: deployment.instances.hex,
        tokenAddress: '0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39',
        symbol: 'HEX',
        decimals: 8
      },
      plsx: {
        instanceAddress: deployment.instances.plsx,
        tokenAddress: '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab',
        symbol: 'PLSX',
        decimals: 18
      },
      pcock: {
        instanceAddress: deployment.instances.pcock,
        tokenAddress: '0xc10A4Ed9b4042222d69ff0B374eddd47ed90fC1F',
        symbol: 'PCOCK',
        decimals: 18
      }
    }),
    // { name, hostname (no protocol), weight }
    relayers: process.env.RELAYER_HOST
      ? [
          {
            name: 'pulsechaincash',
            hostname: process.env.RELAYER_HOST.replace(/^https?:\/\//, ''),
            weight: 1
          }
        ]
      : [],
    pollInterval: 10,
    constants: {
      // starts at this app's launch instead of the Echoer's 11842486 to avoid scanning pre-fork history
      NOTE_ACCOUNT_BLOCK: 28009818,
      ENCRYPTED_NOTES_BLOCK: deployment.encryptedNotesBlock
    },
    routerContract: deployment.routerContract
  }
}
