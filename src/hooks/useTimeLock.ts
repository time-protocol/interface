import { useReadContract, useReadContracts, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { type Address, parseUnits, formatUnits } from 'viem'
import { TIMELOCK_ABI } from '../abi/TimeLock'
import { ERC20_ABI } from '../abi/ERC20'
import { TIMELOCK_ADDRESS } from '../config/contracts'

// ── Read next token ID ──
export function useNextTokenId() {
  return useReadContract({
    address: TIMELOCK_ADDRESS,
    abi: TIMELOCK_ABI,
    functionName: 'nextTokenId',
  })
}

// ── Read lock info by token ID ──
export function useLockInfo(tokenId: bigint) {
  return useReadContract({
    address: TIMELOCK_ADDRESS,
    abi: TIMELOCK_ABI,
    functionName: 'getLock',
    args: [tokenId],
  })
}

// ── Check if lock is expired ──
export function useIsExpired(tokenId: bigint) {
  return useReadContract({
    address: TIMELOCK_ADDRESS,
    abi: TIMELOCK_ABI,
    functionName: 'isExpired',
    args: [tokenId],
  })
}

// ── Get all locks for a specific owner ──
export function useUserLocks(owner: Address | undefined) {
  const { data: nextTokenId, isLoading: isLoadingNextId } = useNextTokenId()

  const totalTokens = nextTokenId ? Number(nextTokenId) - 1 : 0

  // Build ownerOf calls for all token IDs
  const ownerOfCalls = Array.from({ length: totalTokens }, (_, i) => ({
    address: TIMELOCK_ADDRESS as Address,
    abi: TIMELOCK_ABI,
    functionName: 'ownerOf' as const,
    args: [BigInt(i + 1)] as const,
  }))

  const { data: ownerResults, isLoading: isLoadingOwners } = useReadContracts({
    contracts: ownerOfCalls,
    query: {
      enabled: totalTokens > 0 && !!owner,
    },
  })

  // Filter token IDs owned by user
  const userTokenIds: bigint[] = []
  if (ownerResults && owner) {
    ownerResults.forEach((result, index) => {
      if (result.status === 'success' && (result.result as string)?.toLowerCase() === owner.toLowerCase()) {
        userTokenIds.push(BigInt(index + 1))
      }
    })
  }

  // Build getLock calls for user's tokens
  const lockInfoCalls = userTokenIds.map((tokenId) => ({
    address: TIMELOCK_ADDRESS as Address,
    abi: TIMELOCK_ABI,
    functionName: 'getLock' as const,
    args: [tokenId] as const,
  }))

  const { data: lockResults, isLoading: isLoadingLocks, refetch: refetchLocks } = useReadContracts({
    contracts: lockInfoCalls,
    query: {
      enabled: userTokenIds.length > 0,
    },
  })

  const locks = userTokenIds.map((tokenId, index) => {
    const lockData = lockResults?.[index]
    if (lockData?.status !== 'success') return null

    const [token, amount, createdAt, unlockTime] = lockData.result as [Address, bigint, number, number]
    return {
      tokenId,
      token,
      amount,
      createdAt,
      unlockTime,
      isExpired: Math.floor(Date.now() / 1000) >= unlockTime,
    }
  }).filter(Boolean)

  return {
    locks,
    isLoading: isLoadingNextId || isLoadingOwners || isLoadingLocks,
    refetch: refetchLocks,
  }
}

// ── ERC20 token info ──
export function useTokenInfo(tokenAddress: Address | undefined) {
  const results = useReadContracts({
    contracts: tokenAddress ? [
      { address: tokenAddress, abi: ERC20_ABI, functionName: 'name' },
      { address: tokenAddress, abi: ERC20_ABI, functionName: 'symbol' },
      { address: tokenAddress, abi: ERC20_ABI, functionName: 'decimals' },
    ] : [],
    query: { enabled: !!tokenAddress },
  })

  const name = results.data?.[0]?.status === 'success' ? results.data[0].result as string : undefined
  const symbol = results.data?.[1]?.status === 'success' ? results.data[1].result as string : undefined
  const decimals = results.data?.[2]?.status === 'success' ? results.data[2].result as number : undefined

  return { name, symbol, decimals, isLoading: results.isLoading }
}

// ── ERC20 balance ──
export function useTokenBalance(tokenAddress: Address | undefined, account: Address | undefined) {
  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: account ? [account] : undefined,
    query: { enabled: !!tokenAddress && !!account },
  })
}

// ── ERC20 allowance ──
export function useTokenAllowance(tokenAddress: Address | undefined, owner: Address | undefined) {
  return useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: owner ? [owner, TIMELOCK_ADDRESS] : undefined,
    query: { enabled: !!tokenAddress && !!owner },
  })
}

// ── Write: Approve ERC20 ──
export function useApproveToken() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const approve = (tokenAddress: Address, amount: bigint) => {
    writeContract({
      address: tokenAddress,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [TIMELOCK_ADDRESS, amount],
    })
  }

  return { approve, hash, isPending, isConfirming, isSuccess, error }
}

// ── Write: Lock tokens ──
export function useLock() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const lock = (token: Address, amount: bigint, unlockTime: number) => {
    writeContract({
      address: TIMELOCK_ADDRESS,
      abi: TIMELOCK_ABI,
      functionName: 'lock',
      args: [token, amount, unlockTime],
    })
  }

  return { lock, hash, isPending, isConfirming, isSuccess, error }
}

// ── Write: Add to lock ──
export function useAddToLock() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const addToLock = (tokenId: bigint, amount: bigint) => {
    writeContract({
      address: TIMELOCK_ADDRESS,
      abi: TIMELOCK_ABI,
      functionName: 'addToLock',
      args: [tokenId, amount],
    })
  }

  return { addToLock, hash, isPending, isConfirming, isSuccess, error }
}

// ── Write: Redeem ──
export function useRedeem() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const redeem = (tokenId: bigint) => {
    writeContract({
      address: TIMELOCK_ADDRESS,
      abi: TIMELOCK_ABI,
      functionName: 'redeem',
      args: [tokenId],
    })
  }

  return { redeem, hash, isPending, isConfirming, isSuccess, error }
}

// ── Protocol-wide stats (all locks, not user-specific) ──
export interface LockRecord {
  tokenId: bigint
  token: Address
  amount: bigint
  createdAt: number
  unlockTime: number
  owner: Address | null
  isActive: boolean
}

export function useProtocolStats() {
  const { data: nextTokenId, isLoading: isLoadingNextId } = useNextTokenId()
  const totalMinted = nextTokenId ? Number(nextTokenId) - 1 : 0

  // Batch getLock for every token ID
  const getLockCalls = Array.from({ length: totalMinted }, (_, i) => ({
    address: TIMELOCK_ADDRESS as Address,
    abi: TIMELOCK_ABI,
    functionName: 'getLock' as const,
    args: [BigInt(i + 1)] as const,
  }))

  const { data: lockResults, isLoading: isLoadingLocks } = useReadContracts({
    contracts: getLockCalls,
    query: { enabled: totalMinted > 0 },
  })

  // Batch ownerOf for every token ID (reverts for burned tokens → status:'failure')
  const ownerOfCalls = Array.from({ length: totalMinted }, (_, i) => ({
    address: TIMELOCK_ADDRESS as Address,
    abi: TIMELOCK_ABI,
    functionName: 'ownerOf' as const,
    args: [BigInt(i + 1)] as const,
  }))

  const { data: ownerResults, isLoading: isLoadingOwners } = useReadContracts({
    contracts: ownerOfCalls,
    query: { enabled: totalMinted > 0 },
  })

  // Build lock records
  const locks: LockRecord[] = []
  if (lockResults && ownerResults) {
    for (let i = 0; i < totalMinted; i++) {
      const lr = lockResults[i]
      const or = ownerResults[i]
      if (lr?.status !== 'success') continue

      const [token, amount, createdAt, unlockTime] = lr.result as [Address, bigint, number, number]
      const owner = or?.status === 'success' ? (or.result as Address) : null
      const isActive = amount > BigInt(0) && owner !== null

      locks.push({
        tokenId: BigInt(i + 1),
        token,
        amount,
        createdAt,
        unlockTime,
        owner,
        isActive,
      })
    }
  }

  // Unique token addresses used in locks
  const uniqueTokens = [...new Set(locks.filter((l) => l.isActive).map((l) => l.token))]

  // Batch symbol + decimals for each unique token
  const tokenInfoCalls = uniqueTokens.flatMap((addr) => [
    { address: addr, abi: ERC20_ABI, functionName: 'symbol' as const },
    { address: addr, abi: ERC20_ABI, functionName: 'decimals' as const },
  ])

  const { data: tokenInfoResults, isLoading: isLoadingTokenInfo } = useReadContracts({
    contracts: tokenInfoCalls,
    query: { enabled: uniqueTokens.length > 0 },
  })

  // Map token address → { symbol, decimals }
  const tokenMeta: Record<string, { symbol: string; decimals: number }> = {}
  if (tokenInfoResults) {
    uniqueTokens.forEach((addr, idx) => {
      const symRes = tokenInfoResults[idx * 2]
      const decRes = tokenInfoResults[idx * 2 + 1]
      tokenMeta[addr.toLowerCase()] = {
        symbol: symRes?.status === 'success' ? (symRes.result as string) : addr.slice(0, 6),
        decimals: decRes?.status === 'success' ? (decRes.result as number) : 18,
      }
    })
  }

  // ── Computed stats ──
  const activeLocks = locks.filter((l) => l.isActive)
  const redeemedCount = totalMinted - activeLocks.length

  // Unique holders
  const uniqueHolders = new Set(activeLocks.map((l) => l.owner!.toLowerCase())).size

  // TVL per token
  const tvlByToken: Record<string, { symbol: string; decimals: number; total: bigint }> = {}
  for (const l of activeLocks) {
    const key = l.token.toLowerCase()
    if (!tvlByToken[key]) {
      const meta = tokenMeta[key] ?? { symbol: l.token.slice(0, 6), decimals: 18 }
      tvlByToken[key] = { ...meta, total: BigInt(0) }
    }
    tvlByToken[key].total += l.amount
  }

  // Average lock duration (seconds) across ALL created locks (active + redeemed history)
  const allWithDuration = locks.filter((l) => l.createdAt > 0 && l.unlockTime > l.createdAt)
  const avgLockDuration =
    allWithDuration.length > 0
      ? allWithDuration.reduce((sum, l) => sum + (l.unlockTime - l.createdAt), 0) / allWithDuration.length
      : 0

  return {
    totalMinted,
    activeCount: activeLocks.length,
    redeemedCount,
    uniqueHolders,
    tvlByToken,
    avgLockDuration,
    locks,
    activeLocks,
    tokenMeta,
    isLoading: isLoadingNextId || isLoadingLocks || isLoadingOwners || isLoadingTokenInfo,
  }
}

export { parseUnits, formatUnits }
