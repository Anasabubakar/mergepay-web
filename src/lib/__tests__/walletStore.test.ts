import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { useWalletStore } from "../wallet-store";

describe("Wallet Store Persistence", () => {
  let store: Record<string, string> = {};

  beforeEach(() => {
    store = {};
    (global as any).window = {
      localStorage: {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
          store[key] = value;
        },
        removeItem: (key: string) => {
          delete store[key];
        },
      },
    };
    useWalletStore.setState({ publicKey: null, isConnected: false });
  });

  it("starts with null public key and false connection status", () => {
    const state = useWalletStore.getState();
    assert.equal(state.publicKey, null);
    assert.equal(state.isConnected, false);
  });

  it("updates public key and connection status correctly", () => {
    useWalletStore.getState().setPublicKey("GABC123");
    const state = useWalletStore.getState();
    assert.equal(state.publicKey, "GABC123");
    assert.equal(state.isConnected, true);
  });

  it("clears state on disconnect", () => {
    useWalletStore.getState().setPublicKey("GABC123");
    useWalletStore.getState().disconnect();
    const state = useWalletStore.getState();
    assert.equal(state.publicKey, null);
    assert.equal(state.isConnected, false);
  });
});
