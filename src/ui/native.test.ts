import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn();
vi.mock("@tauri-apps/api/core", () => ({ invoke }));

const { shareWhatsApp, printDocument, saveDocument } = await import("./native");

const setTauri = (on: boolean) => {
  if (on) (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
  else delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
};

describe("native bridge", () => {
  beforeEach(() => invoke.mockReset());
  afterEach(() => setTauri(false));

  it("refuses every action outside the desktop app", async () => {
    setTauri(false);
    await expect(shareWhatsApp("77710000000", {} as never, true)).rejects.toThrow(/установленном приложении/);
    await expect(printDocument({} as never)).rejects.toThrow(/установленном приложении/);
    await expect(saveDocument("pdf", {} as never)).rejects.toThrow(/установленном приложении/);
    expect(invoke).not.toHaveBeenCalled();
  });

  it("sends the PDF bytes and phone to share_whatsapp", async () => {
    setTauri(true);
    vi.doMock("../document/pdf", () => ({ renderReferralPdf: async () => ({ bytes: new Uint8Array([37, 80]) }) }));
    invoke.mockResolvedValue("sent");
    await expect(shareWhatsApp("77710000000", {} as never, true)).resolves.toBe("sent");
    const [cmd, bytes, opts] = invoke.mock.calls[0]!;
    expect(cmd).toBe("share_whatsapp");
    expect(bytes).toEqual(new Uint8Array([37, 80]));
    expect(opts.headers["x-phone"]).toBe("77710000000");
    expect(opts.headers["x-send"]).toBe("1");
    expect(decodeURIComponent(opts.headers["x-name"])).toMatch(/\.pdf$/);
  });
});
