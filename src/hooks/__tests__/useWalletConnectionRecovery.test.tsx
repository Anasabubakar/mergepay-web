import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useWalletConnectionRecovery } from "../useWalletConnectionRecovery";

vi.mock("@/lib/stellar", () => ({
  isFreighterAvailable: vi.fn().mockResolvedValue(true),
  autoReconnectWallet: vi.fn().mockResolvedValue({ success: true, publicKey: "GABC123" }),
  withTimeout: vi.fn((p) => p),
  WalletError: class WalletError extends Error {
    code: string;
    constructor(code: string, message: string) {
      super(message);
      this.code = code;
    }
  },
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  },
}));

describe("useWalletConnectionRecovery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("initializes and recovers wallet session successfully", async () => {
    const { result } = renderHook(() => useWalletConnectionRecovery());
    expect(result.current.status).toBe("checking");

    await vi.waitFor(() => {
      expect(result.current.status).toBe("connected");
    });
    expect(result.current.publicKey).toBe("GABC123");
  });
});
