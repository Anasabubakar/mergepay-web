"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useWalletConnectionRecovery } from "../../hooks/useWalletConnectionRecovery";

export function WalletSyncBanner() {
  const { status, recover } = useWalletConnectionRecovery();

  if (status !== "error" && status !== "locked" && status !== "unavailable") {
    return null;
  }

  return (
    <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-3 text-amber-900 dark:text-amber-200 flex items-center justify-between gap-4 text-sm">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>
          {status === "locked"
            ? "Freighter wallet is locked. Unlock it to restore your session."
            : status === "unavailable"
            ? "Freighter extension is not available or not installed."
            : "Wallet session synchronization failed. Please reconnect."}
        </span>
      </div>
      <button
        onClick={recover}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-600 text-white hover:bg-amber-700 text-xs font-medium transition-colors"
      >
        <RefreshCw className="h-3 w-3" />
        Reconnect
      </button>
    </div>
  );
}
