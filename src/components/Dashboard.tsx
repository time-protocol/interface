import { formatUnits } from 'viem'
import { useProtocolStats, type LockRecord } from '../hooks/useTimeLock'
import { TIMELOCK_ADDRESS } from '../config/contracts'

function shortenAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

function formatDuration(seconds: number) {
  if (seconds <= 0) return '—'
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  if (d > 365) return `${(d / 365).toFixed(1)}y`
  if (d > 0) return `${d}d ${h}h`
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

function formatDate(ts: number) {
  return new Date(ts * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// ── Stat Card ──
function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string
  value: string | number
  sub?: string
  icon: React.ReactNode
}) {
  return (
    <div className="glass-card p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center shrink-0 text-indigo-400">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-zinc-500 mb-1">{label}</p>
        <p className="text-xl font-bold tracking-tight truncate">{value}</p>
        {sub && <p className="text-[11px] text-zinc-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

// ── TVL Token Row ──
function TvlRow({
  symbol,
  amount,
  decimals,
  tokenAddress,
}: {
  symbol: string
  amount: bigint
  decimals: number
  tokenAddress: string
}) {
  const formatted = formatUnits(amount, decimals)
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--color-border)] last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
          {symbol.slice(0, 2)}
        </div>
        <div>
          <p className="text-sm font-medium">{symbol}</p>
          <p className="text-[11px] text-zinc-600 font-mono">{shortenAddress(tokenAddress)}</p>
        </div>
      </div>
      <p className="text-sm font-semibold font-mono">{formatted}</p>
    </div>
  )
}

// ── Lock Row for recent locks table ──
function LockRow({
  lock,
  tokenMeta,
}: {
  lock: LockRecord
  tokenMeta: Record<string, { symbol: string; decimals: number }>
}) {
  const meta = tokenMeta[lock.token.toLowerCase()]
  const symbol = meta?.symbol ?? lock.token.slice(0, 6)
  const decimals = meta?.decimals ?? 18
  const formattedAmount = formatUnits(lock.amount, decimals)
  const now = new Date().getTime();
  const nowTime = Math.floor(now / 1000)
  const isExpired = nowTime >= lock.unlockTime

  return (
    <tr className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-white/[0.02] transition-colors">
      <td className="py-3 pr-4 text-sm font-mono text-zinc-400">#{lock.tokenId.toString()}</td>
      <td className="py-3 pr-4">
        <span className="text-sm">{formattedAmount}</span>
        <span className="text-xs text-zinc-500 ml-1">{symbol}</span>
      </td>
      <td className="py-3 pr-4 text-sm text-zinc-400 font-mono hidden sm:table-cell">
        {lock.owner ? shortenAddress(lock.owner) : '—'}
      </td>
      <td className="py-3 pr-4 text-xs text-zinc-500 hidden md:table-cell">{formatDate(lock.createdAt)}</td>
      <td className="py-3 pr-4 text-xs text-zinc-500 hidden md:table-cell">{formatDate(lock.unlockTime)}</td>
      <td className="py-3">
        {lock.isActive ? (
          isExpired ? (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-medium">
              Claimable
            </span>
          ) : (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-medium">
              Locked
            </span>
          )
        ) : (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-500/15 text-zinc-500 font-medium">
            Redeemed
          </span>
        )}
      </td>
    </tr>
  )
}

// ── Dashboard ──
export function Dashboard() {
  const {
    totalMinted,
    activeCount,
    redeemedCount,
    uniqueHolders,
    tvlByToken,
    avgLockDuration,
    locks,
    tokenMeta,
    isLoading,
  } = useProtocolStats()

  if (isLoading) {
    return (
      <div className="text-center py-20">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-zinc-400 text-sm">Loading protocol data...</p>
      </div>
    )
  }

  const tvlEntries = Object.entries(tvlByToken)
  const recentLocks = [...locks].reverse().slice(0, 20).filter((lock) => lock.isActive)

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Contract info */}
      <div className="flex items-center gap-2 text-xs text-zinc-600">
        <span>Contract:</span>
        <a
          href={`https://sepolia.etherscan.io/address/${TIMELOCK_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-indigo-400/80 hover:text-indigo-400 transition-colors"
        >
          {shortenAddress(TIMELOCK_ADDRESS)}
        </a>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Locks"
          value={totalMinted}
          sub={`${redeemedCount} redeemed`}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          }
        />
        <StatCard
          label="Active Locks"
          value={activeCount}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
        />
        <StatCard
          label="Unique Holders"
          value={uniqueHolders}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
        />
        <StatCard
          label="Avg Lock Duration"
          value={formatDuration(avgLockDuration)}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="2" x2="12" y2="6" />
              <line x1="12" y1="18" x2="12" y2="22" />
              <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
              <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
              <line x1="2" y1="12" x2="6" y2="12" />
              <line x1="18" y1="12" x2="22" y2="12" />
            </svg>
          }
        />
      </div>

      {/* TVL Breakdown */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-zinc-300 mb-4">Total Value Locked</h3>
        {tvlEntries.length === 0 ? (
          <p className="text-sm text-zinc-600 py-4 text-center">No active locks</p>
        ) : (
          <div>
            {tvlEntries.map(([addr, { symbol, decimals, total }]) => (
              <TvlRow key={addr} symbol={symbol} amount={total} decimals={decimals} tokenAddress={addr} />
            ))}
          </div>
        )}
      </div>

      {/* Recent Locks Table */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-zinc-300 mb-4">Recent Locks</h3>
        {recentLocks.length === 0 ? (
          <p className="text-sm text-zinc-600 py-4 text-center">No locks yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[11px] text-zinc-500 uppercase tracking-wider">
                  <th className="pb-2 pr-4 font-medium">ID</th>
                  <th className="pb-2 pr-4 font-medium">Amount</th>
                  <th className="pb-2 pr-4 font-medium hidden sm:table-cell">Holder</th>
                  <th className="pb-2 pr-4 font-medium hidden md:table-cell">Created</th>
                  <th className="pb-2 pr-4 font-medium hidden md:table-cell">Unlock</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLocks.map((lock) => (
                  <LockRow key={lock.tokenId.toString()} lock={lock} tokenMeta={tokenMeta} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
