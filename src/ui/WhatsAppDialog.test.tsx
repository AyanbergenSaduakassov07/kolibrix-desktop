import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WhatsAppDialog } from "./WhatsAppDialog";

const open = (phone: string, onConfirm = vi.fn()) => {
  render(<WhatsAppDialog open onOpenChange={() => undefined} phone={phone} onConfirm={onConfirm} />);
  return onConfirm;
};

describe("WhatsAppDialog", () => {
  it("shows the normalized number and confirms with digits only", async () => {
    const onConfirm = open("8 (771) 000-00-00");
    expect(screen.getByText("+77710000000")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Открыть чат" }));
    expect(onConfirm).toHaveBeenCalledWith("77710000000", true);
  });

  it("disables confirmation when there is no number", () => {
    const onConfirm = open("");
    expect((screen.getByRole("button", { name: "Открыть чат" }) as HTMLButtonElement).disabled).toBe(true);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
