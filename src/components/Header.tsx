import { ConnectButton } from '@rainbow-me/rainbowkit'

export function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]/60 backdrop-blur-md sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuToggle}
          className="md:hidden text-zinc-400 hover:text-white transition-colors p-1"
          aria-label="Toggle menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        {/* Logo — hidden on desktop since sidebar has it */}
        <div className="flex items-center gap-1">
          <div className="w-7 h-7 flex items-center justify-center">
            🔐
          </div>
          <span className="text-lg font-bold gradient-text tracking-tight"> Time Protocol</span>
        </div>
      </div>
      <ConnectButton showBalance={false} />
    </header>
  )
}
