import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { type Address, isAddress, parseUnits, formatUnits } from 'viem'
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react'
import {
  useTokenInfo,
  useTokenBalance,
  useTokenAllowance,
  useApproveToken,
  useLock,
} from '../hooks/useTimeLock'
import { lockTokenAddress } from '../config/token'

const contractAddress = import.meta.env.VITE_TEST_CONTRACT_ADDRESS

const tokenEntries = Object.entries(lockTokenAddress) as [string, string][]

function TokenSelect({
  tokens,
  value,
  onChange,
}: {
  tokens: Record<string, string>
  value: string
  onChange: (addr: string) => void
}) {
  const entries = Object.entries(tokens) as [string, string][]
  const selectedLabel = entries.find(([, addr]) => addr === value)?.[0] ?? 'Select token'

  return (
    <Listbox value={value} onChange={onChange}>
      <div className="relative">
        <ListboxButton className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-sm font-mono text-left focus:outline-none focus:border-indigo-500 transition-colors flex items-center justify-between cursor-pointer">
          <span className={value ? 'text-zinc-200' : 'text-zinc-600'}>{selectedLabel}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-500 shrink-0">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </ListboxButton>

        <ListboxOptions className="absolute z-10 mt-1 w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl py-1 shadow-xl shadow-black/40 focus:outline-none max-h-60 overflow-auto">
          {entries.map(([name, addr]) => (
            <ListboxOption
              key={addr}
              value={addr}
              className="group cursor-pointer select-none px-4 py-2.5 text-sm font-mono transition-colors data-[focus]:bg-indigo-500/15 data-[selected]:text-indigo-400"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{name}</span>
                <span className="text-[11px] text-zinc-600 group-data-[selected]:text-indigo-400/60">
                  {addr.slice(0, 6)}...{addr.slice(-4)}
                </span>
              </div>
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  )
}

export function CreateLock() {
  const { address } = useAccount()
  const navigate = useNavigate()

  const [tokenAddress, setTokenAddress] = useState(tokenEntries[0]?.[1] ?? '')
  const [customTokenAddress, setCustomTokenAddress] = useState(false)
  const [amount, setAmount] = useState('')
  const [unlockDate, setUnlockDate] = useState('')

  const validTokenAddress = isAddress(tokenAddress) ? (tokenAddress as Address) : undefined

  const { symbol, decimals, isLoading: isLoadingToken } = useTokenInfo(validTokenAddress)
  const { data: balance, refetch: refetchBalance } = useTokenBalance(validTokenAddress, address)
  const { data: allowance, refetch: refetchAllowance } = useTokenAllowance(validTokenAddress, address)

  const {
    approve,
    isPending: isApprovePending,
    isConfirming: isApproveConfirming,
    isSuccess: isApproveSuccess,
  } = useApproveToken()

  const {
    lock,
    isPending: isLockPending,
    isConfirming: isLockConfirming,
    isSuccess: isLockSuccess,
    error: lockError,
  } = useLock()

  const parsedAmount = useMemo(() => {
    if (!amount || !decimals) return BigInt(0)
    try {
      return parseUnits(amount, decimals)
    } catch {
      return BigInt(0)
    }
  }, [amount, decimals])

  const unlockTimestamp = useMemo(() => {
    if (!unlockDate) return 0
    return Math.floor(new Date(unlockDate).getTime() / 1000)
  }, [unlockDate])

  const needsApproval = allowance !== undefined && parsedAmount > BigInt(0) && allowance < parsedAmount
  const hasEnoughBalance = balance !== undefined && parsedAmount > BigInt(0) && balance >= parsedAmount

  const canLock =
    validTokenAddress &&
    parsedAmount > BigInt(0) &&
    unlockTimestamp > Math.floor(Date.now() / 1000) &&
    hasEnoughBalance &&
    !needsApproval

  // Refresh allowance after approval
  useEffect(() => {
    if (isApproveSuccess) {
      refetchAllowance()
    }
  }, [isApproveSuccess, refetchAllowance])

  // Reset form after successful lock and navigate to My Locks
  useEffect(() => {
    if (isLockSuccess) {
      setAmount('')
      setUnlockDate('')
      refetchBalance()
      navigate('/locks')
    }
  }, [isLockSuccess, navigate, refetchBalance])

  const handleApprove = () => {
    if (!validTokenAddress) return
    approve(validTokenAddress, parsedAmount)
  }

  const handleLock = () => {
    if (!validTokenAddress || !canLock) return
    lock(validTokenAddress, parsedAmount, unlockTimestamp)
  }

  const formattedBalance = balance !== undefined && decimals !== undefined
    ? formatUnits(balance, decimals)
    : '—'

  // Minimum date: current time + 1 minute
  const minDate = new Date(Date.now() + 60000).toISOString().slice(0, 16)

  return (
    <div className="glass-card p-6 max-w-lg mx-auto">
      <h2 className="text-xl font-semibold mb-6">Create New Lock</h2>

      {/* Token Address */}
      <div className="mb-4">
        <label className="block text-sm text-zinc-400 mb-1.5">ERC20 Token Address
          <button
            onClick={() => setCustomTokenAddress(!customTokenAddress)}
            className="ml-2 cursor-pointer text-xs bg-indigo-500/20 text-indigo-400 px-2.5 py-1 rounded-lg hover:bg-indigo-500/30 transition-colors"
          >
            {!customTokenAddress ? 'Custom' : 'Back'}
          </button></label>
        {
          customTokenAddress ? <input
            type="text"
            value={tokenAddress}
            onChange={(e) => setTokenAddress(e.target.value)}
            placeholder="0x..."
            className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-zinc-600"
          /> :
            <TokenSelect
              tokens={lockTokenAddress}
              value={tokenAddress}
              onChange={setTokenAddress}
            />
        }
        {validTokenAddress && !isLoadingToken && symbol && customTokenAddress && (
          <p className="text-xs text-indigo-400 mt-1.5">
            Token: {symbol}
          </p>
        )}
        {tokenAddress && !isAddress(tokenAddress) && (
          <p className="text-xs text-red-400 mt-1.5">Invalid address</p>
        )}
      </div>

      {/* Amount */}
      <div className="mb-4">
        <label className="block text-sm text-zinc-400 mb-1.5">Amount</label>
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
          />
          {validTokenAddress && (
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
          )}
        </div>
        {validTokenAddress && (
          <p className="text-xs text-zinc-500 mt-1.5">
            Balance: {formattedBalance} {symbol}
          </p>
        )}
        {parsedAmount > BigInt(0) && !hasEnoughBalance && balance !== undefined && (
          <p className="text-xs text-red-400 mt-1">Insufficient balance</p>
        )}
      </div>

      {/* Unlock Date */}
      <div className="mb-6">
        <label className="block text-sm text-zinc-400 mb-1.5">Unlock Date & Time</label>
        <input
          type="datetime-local"
          value={unlockDate}
          onChange={(e) => setUnlockDate(e.target.value)}
          min={minDate}
          className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        />
        {unlockTimestamp > 0 && unlockTimestamp <= Math.floor(Date.now() / 1000) && (
          <p className="text-xs text-red-400 mt-1">Unlock time must be in the future</p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-4">
        {needsApproval ? (
          <button
            onClick={handleApprove}
            disabled={isApprovePending || isApproveConfirming}
            className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isApprovePending
              ? 'Confirm in wallet...'
              : isApproveConfirming
                ? 'Approving...'
                : `Approve ${symbol}`}
          </button>
        ) : (
          <button
            onClick={handleLock}
            disabled={!canLock || isLockPending || isLockConfirming}
            className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLockPending
              ? 'Confirm in wallet...'
              : isLockConfirming
                ? 'Locking...'
                : 'Lock Tokens'}
          </button>
        )}
      </div>

      {lockError && (
        <p className="text-xs text-red-400 mt-3 break-all">
          Error: {lockError.message.split('\n')[0]}
        </p>
      )}

      {isLockSuccess && (
        <p className="text-xs text-emerald-400 mt-3">
          Lock created successfully! NFT minted to your wallet.
        </p>
      )}

      <div className="text-sm text-zinc-500 mt-1.5">
        <p>🔒 Tokens are locked by an immutable smart contract.</p>

        <p>⏳ Withdrawable automatically after unlock time.</p>

        <p>❌ No admin, no owner, no backdoor. <a className='text-indigo-400' href={`https://sepolia.etherscan.io/token/${contractAddress}#code`} target="_blank" rel="noopener noreferrer">learn more</a></p>
      </div>
    </div>
  )
}
