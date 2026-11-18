import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke }));

const { openWhatsApp, printDocument, saveDocument } = await import("./native");

const setTauri = (on: boolean) => {
  if (on) (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
  else delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
};

describe("native bridge", () => {
  beforeEach(() => invoke.mockReset());
  afterEach(() => setTauri(false));

  it("refuses every action outside the desktop app", async () => {
    setTauri(false);
    await expect(openWhatsApp("77710000000")).rejects.toThrow(/установленном приложении/);
    await expect(printDocument({} as never)).rejects.toThrow(/установленном приложении/);
    await expect(saveDocument("pdf", {} as never)).rejects.toThrow(/установленном приложении/);
    expect(invoke).not.toHaveBeenCalled();
  });

  it("passes only digits to open_whatsapp", async () => {
    setTauri(true);
    invoke.mockResolvedValue(undefined);
    await openWhatsApp("77710000000");
    expect(invoke).toHaveBeenCalledWith("open_whatsapp", { phone: "77710000000" });
  });
});
