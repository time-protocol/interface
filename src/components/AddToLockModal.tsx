import { useState, useEffect, useMemo } from 'react'
import { useAccount } from 'wagmi'
import { type Address, parseUnits, formatUnits } from 'viem'
import {
  useTokenInfo,
  useTokenBalance,
  useTokenAllowance,
  useApproveToken,
  useAddToLock,
} from '../hooks/useTimeLock'

interface LockData {
  tokenId: bigint
  token: Address
  amount: bigint
  createdAt: number
  unlockTime: number
}

export function AddToLockModal({
  lock,
  onClose,
  onSuccess,
}: {
  lock: LockData
  onClose: () => void
  onSuccess: () => void
}) {
  const { address } = useAccount()
  const [amount, setAmount] = useState('')

  const { symbol, decimals } = useTokenInfo(lock.token)
  const { data: balance } = useTokenBalance(lock.token, address)
  const { data: allowance, refetch: refetchAllowance } = useTokenAllowance(lock.token, address)

  const { approve, isPending: isApprovePending, isConfirming: isApproveConfirming, isSuccess: isApproveSuccess } = useApproveToken()
  const { addToLock, isPending: isAddPending, isConfirming: isAddConfirming, isSuccess: isAddSuccess, error: addError } = useAddToLock()

  const parsedAmount = useMemo(() => {
    if (!amount || !decimals) return BigInt(0)
    try {
      return parseUnits(amount, decimals)
    } catch {
      return BigInt(0)
    }
  }, [amount, decimals])

  const needsApproval = allowance !== undefined && parsedAmount > BigInt(0) && allowance < parsedAmount
  const hasEnoughBalance = balance !== undefined && parsedAmount > BigInt(0) && balance >= parsedAmount

  useEffect(() => {
    if (isApproveSuccess) refetchAllowance()
  }, [isApproveSuccess, refetchAllowance])

  useEffect(() => {
    if (isAddSuccess) {
      onSuccess()
      onClose()
    }
  }, [isAddSuccess, onSuccess, onClose])

  const formattedBalance = balance !== undefined && decimals !== undefined
    ? formatUnits(balance, decimals)
    : '—'

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="glass-card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold">Add to Lock #{lock.tokenId.toString()}</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors text-xl">&times;</button>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-zinc-400 mb-1.5">Amount ({symbol})</label>
          <div className="relative">
            <input
              type="text"
              value={amount}
              onChange={(e) => {
                const val = e.target.value
                if (/^\d*\.?\d*$/.test(val)) setAmount(val)
              }}
              placeholder="0.0"
              className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-zinc-600 pr-20"
              autoFocus
            />
            <button
              onClick={() => {
                if (balance !== undefined && decimals !== undefined) {
                  setAmount(formatUnits(balance, decimals))
                }
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs bg-indigo-500/20 text-indigo-400 px-2.5 py-1 rounded-lg hover:bg-indigo-500/30 transition-colors"
            >
              MAX
            </button>
          </div>
          <p className="text-xs text-zinc-500 mt-1.5">
            Balance: {formattedBalance} {symbol}
          </p>
        </div>

        <div className="flex gap-3">
          {needsApproval ? (
            <button
              onClick={() => approve(lock.token, parsedAmount)}
              disabled={isApprovePending || isApproveConfirming || !hasEnoughBalance}
              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isApprovePending ? 'Confirm...' : isApproveConfirming ? 'Approving...' : `Approve ${symbol}`}
            </button>
          ) : (
            <button
              onClick={() => addToLock(lock.tokenId, parsedAmount)}
              disabled={!hasEnoughBalance || parsedAmount === BigInt(0) || isAddPending || isAddConfirming}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isAddPending ? 'Confirm...' : isAddConfirming ? 'Adding...' : 'Add Tokens'}
            </button>
          )}
        </div>

        {addError && (
          <p className="text-xs text-red-400 mt-3 break-all">
            Error: {addError.message.split('\n')[0]}
          </p>
        )}
      </div>
    </div>
  )
}
