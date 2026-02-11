import { useState, useEffect } from 'react'
import { type Address, formatUnits } from 'viem'
import { useTokenInfo } from '../hooks/useTimeLock'

interface LockData {
  tokenId: bigint
  token: Address
  amount: bigint
  createdAt: number
  unlockTime: number
  isExpired: boolean
}

function useCountdown(targetTimestamp: number) {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000))

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Math.floor(Date.now() / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const remaining = targetTimestamp - now
  if (remaining <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true }

  const days = Math.floor(remaining / 86400)
  const hours = Math.floor((remaining % 86400) / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const seconds = remaining % 60

  return { days, hours, minutes, seconds, isExpired: false }
}

function shortenAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

function formatDate(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function LockCard({
  lock,
  onRedeem,
  onAddToLock,
  isRedeeming,
}: {
  lock: LockData
  onRedeem: (tokenId: bigint) => void
  onAddToLock: (lock: LockData) => void
  isRedeeming: boolean
}) {
  const { symbol, decimals } = useTokenInfo(lock.token)
  const countdown = useCountdown(lock.unlockTime)

  const formattedAmount = decimals !== undefined
    ? formatUnits(lock.amount, decimals)
    : lock.amount.toString()

  const progress = (() => {
    const total = lock.unlockTime - lock.createdAt
    const elapsed = Math.floor(Date.now() / 1000) - lock.createdAt
    return Math.min(100, Math.max(0, (elapsed / total) * 100))
  })()

  return (
    <div className="glass-card p-5 glow hover:border-indigo-500/30 transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600" />
          <span className="text-sm font-semibold">Lock #{lock.tokenId.toString()}</span>
        </div>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${
            countdown.isExpired
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-indigo-500/20 text-indigo-400'
          }`}
        >
          {countdown.isExpired ? 'Unlocked' : 'Locked'}
        </span>
      </div>

      {/* Amount */}
      <div className="mb-4">
        <p className="text-2xl font-bold tracking-tight">
          {Number(formattedAmount).toLocaleString(undefined, { maximumFractionDigits: 6 })}
        </p>
        <p className="text-sm text-zinc-400">{symbol || shortenAddress(lock.token)}</p>
      </div>

      {/* Countdown or Expired */}
      {!countdown.isExpired ? (
        <div className="grid grid-cols-4 gap-2 mb-4">
          {[
            { label: 'Days', value: countdown.days },
            { label: 'Hrs', value: countdown.hours },
            { label: 'Min', value: countdown.minutes },
            { label: 'Sec', value: countdown.seconds },
          ].map(({ label, value }) => (
            <div key={label} className="text-center bg-[var(--color-surface)] rounded-lg py-2">
              <p className="text-lg font-bold font-mono">{String(value).padStart(2, '0')}</p>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mb-4 text-center py-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
          <p className="text-sm text-emerald-400 font-medium">Ready to redeem</p>
        </div>
      )}

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
          <span>{formatDate(lock.createdAt)}</span>
          <span>{formatDate(lock.unlockTime)}</span>
        </div>
        <div className="h-1.5 bg-[var(--color-surface)] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              countdown.isExpired
                ? 'bg-emerald-500'
                : 'bg-gradient-to-r from-indigo-500 to-purple-500'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Token info */}
      <div className="text-xs text-zinc-500 mb-4 font-mono">
        Token: {shortenAddress(lock.token)}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {countdown.isExpired ? (
          <button
            onClick={() => onRedeem(lock.tokenId)}
            disabled={isRedeeming}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-medium py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isRedeeming ? 'Redeeming...' : 'Redeem'}
          </button>
        ) : (
          <button
            onClick={() => onAddToLock(lock)}
            className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] text-zinc-300 font-medium py-2.5 rounded-xl text-sm hover:border-indigo-500/50 hover:text-white transition-all"
          >
            Add Tokens
          </button>
        )}
      </div>
    </div>
  )
}
