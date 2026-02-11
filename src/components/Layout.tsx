import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function Layout() {
  const { isConnected } = useAccount()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Header onMenuToggle={() => setSidebarOpen((o) => !o)} />

      <div className="flex flex-1 min-h-0">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-8">
          {!isConnected ? (
            <div className="text-center py-16">
              <div className="glass-card inline-block p-8">
                <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-indigo-400">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <p className="text-zinc-300 font-medium mb-2">Connect Your Wallet</p>
                <p className="text-zinc-500 text-sm">
                  Connect your wallet to start locking tokens and minting Time Lock NFTs.
                </p>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  )
}
