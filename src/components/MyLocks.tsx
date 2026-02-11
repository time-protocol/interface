import { useState, useCallback } from 'react'
import { useAccount } from 'wagmi'
import { type Address } from 'viem'
import { useUserLocks, useRedeem } from '../hooks/useTimeLock'
import { LockCard } from './LockCard'
import { AddToLockModal } from './AddToLockModal'

interface LockData {
  tokenId: bigint
  token: Address
  amount: bigint
  createdAt: number
  unlockTime: number
  isExpired: boolean
}

export function MyLocks() {
  const { address } = useAccount()
  const { locks, isLoading, refetch } = useUserLocks(address)

  const { redeem, isPending: isRedeemPending, isConfirming: isRedeemConfirming } = useRedeem()
  const [redeemingTokenId, setRedeemingTokenId] = useState<bigint | null>(null)
  const [addToLockTarget, setAddToLockTarget] = useState<LockData | null>(null)

  const handleRedeem = useCallback(
    (tokenId: bigint) => {
      setRedeemingTokenId(tokenId)
      redeem(tokenId)
    },
    [redeem],
  )

  const handleAddToLock = useCallback((lock: LockData) => {
    setAddToLockTarget(lock)
  }, [])

  if (!address) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--color-surface-light)] flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-500">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <p className="text-zinc-400 text-sm">Connect your wallet to view your locks</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="text-center py-20">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-zinc-400 text-sm">Loading your locks...</p>
      </div>
    )
  }

  if (!locks || locks.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--color-surface-light)] flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-500">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <p className="text-zinc-400 text-sm mb-1">No locks found</p>
        <p className="text-zinc-600 text-xs">Create your first time lock above</p>
      </div>
    )
  }

  return (
    <>
      <div className="max-w-[1920px] mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {locks.map((lock) =>
          lock ? (
            <LockCard
              key={lock.tokenId.toString()}
              lock={lock}
              onRedeem={handleRedeem}
              onAddToLock={handleAddToLock}
              isRedeeming={
                redeemingTokenId === lock.tokenId && (isRedeemPending || isRedeemConfirming)
              }
            />
          ) : null,
        )}
      </div>

      {addToLockTarget && (
        <AddToLockModal
          lock={addToLockTarget}
          onClose={() => setAddToLockTarget(null)}
          onSuccess={() => refetch()}
        />
      )}
    </>
  )
}
