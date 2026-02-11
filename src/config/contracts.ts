import { TIMELOCK_ABI } from '../abi/TimeLock'

export const TIMELOCK_ADDRESS = import.meta.env.VITE_TEST_CONTRACT_ADDRESS

export const timeLockConfig = {
  address: TIMELOCK_ADDRESS,
  abi: TIMELOCK_ABI,
} as const
