"use client";

import Link from "next/link";
import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
} from "@coinbase/onchainkit/wallet";
import {
  Address,
  Avatar,
  Name,
  Identity,
  EthBalance,
} from "@coinbase/onchainkit/identity";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-gray-950/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-green-500 text-sm font-bold text-gray-950">
            Bi
          </span>
          <span className="text-sm tracking-tight">Bindl</span>
        </Link>

        {/* Nav links */}
        <div className="hidden items-center gap-6 sm:flex">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-white"
          >
            <i className="bi bi-speedometer2" />
            Dashboard
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-white"
          >
            <i className="bi bi-file-earmark-plus" />
            Create Contract
          </Link>
        </div>

        {/* Wallet */}
        <Wallet>
          <ConnectWallet className="rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-gray-950 transition-colors hover:bg-green-400">
            <Avatar className="h-6 w-6" />
            <Name />
          </ConnectWallet>
          <WalletDropdown>
            <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
              <Avatar />
              <Name />
              <Address />
              <EthBalance />
            </Identity>
            <WalletDropdownDisconnect />
          </WalletDropdown>
        </Wallet>

      </nav>
    </header>
  );
}
