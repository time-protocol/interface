import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { http } from 'wagmi'
import { sepolia } from 'wagmi/chains'

const SEPOLIA_RPC_URL = import.meta.env.VITE_SEPOLIA_RPC_URL

export const config = getDefaultConfig({
  appName: '🔐 Time Protocol',
  // Replace with your own WalletConnect project ID from https://cloud.walletconnect.com
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID,
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(SEPOLIA_RPC_URL),
  },
})
