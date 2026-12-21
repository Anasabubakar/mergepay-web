"client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";


/**
 * Live Freighter wallet connectivity, as seen by the connection monitor
 * (src/hooks/useWalletConnectionMonitor.ts).
 *
 * This is deliberately separate from the auth session: a user can hold a
 * valid JWT while their wallet extension is locked or disconnected, and
 * wallet-dependent actions (signing settlements, treasury transfers) must
 * be paused until it is reconnected.
 */
interface WalletConnectionState {
  /**
   * `null` = not yet determined (initial state, or signed out),
   * `true` = Freighter reports connected, `false` = disconnected/locked.
   */
  isConnected: boolean | null;
  setConnected: (connected: boolean | null) => void;
}

/**
 * Convenience selector: true only when the wallet is known to be
 * disconnected. Unknown (monitor hasn't reported yet) is treated as
 * connected so the UI never locks on first paint.
 */
export function useWalletDisconnected(): boolean {
  return useWalletStore((s) => s.isConnected === false);
}
export interface WalletState {
  publicKey: string | null;
  isConnected: boolean;
  setPublicKey: (publicKey: string | null) => void;
  setConnected: (isConnected: boolean) => void;
  disconnect: () => void;
}

function unavailableStorage(): Storage {
  return {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    length: 0,
    clear: () => {},
    key: () => null,
  };
}

function safeStorage(): Storage {
  if (typeof window === "undefined") return unavailableStorage();
  try {
    return localStorage;
  } catch {
    return unavailableStorage();
  }
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      publicKey: null,
      isConnected: false,
      setPublicKey: (publicKey) => set({ publicKey, isConnected: Boolean(publicKey) }),
      setConnected: (isConnected) => set({ isConnected }),
      disconnect: () => set({ publicKey: null, isConnected: false }),
    }),
    {
      name: "mergepay.wallet",
      storage: createJSONStorage(() => safeStorage()),
      version: 1,
      merge: (persisted, current) => {
        const state = persisted as Partial<WalletState> | null | undefined;
        const publicKey = typeof state?.publicKey === "string" ? state.publicKey : null;
        return {
          ...current,
          publicKey,
          isConnected: Boolean(publicKey),
        };
      },
    }
  )
);
