import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { saveDocument } from "./ui/native";

vi.mock("./ui/native", () => ({
  saveDocument: vi.fn(async () => "/tmp/x.pdf"),
  printDocument: vi.fn(),
  shareWhatsApp: vi.fn(),
}));
vi.mock("./ui/pdfPreview", () => ({ renderPreview: vi.fn(async () => []) }));

const renderApp = async () => {
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: /Наурызбай/ }));
};

describe("App", () => {
  afterEach(cleanup);

  it("asks for the branch first and shows only that branch's exams", async () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Выберите филиал" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /Манаса/ }));
    expect(screen.queryByRole("checkbox", { name: "ТРГ в прямой или боковой проекции (расчёт включён)" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Панорамный снимок зубов (ОПТГ)" })).toBeTruthy();
  });

  it("renders the three sections and actions", async () => {
    await renderApp();
    for (const name of ["Врач и пациент", "Исследования", "Зубы"]) {
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    }
    expect(screen.getByRole("button", { name: /Сохранить PDF/ })).toBeTruthy();
  });

  it("toggles a tooth by click and shows pressed state", async () => {
    await renderApp();
    const t = screen.getByRole("checkbox", { name: "Ряд 1, слева, зуб 8" });
    await userEvent.click(t);
    expect(t.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(t);
    expect(t.getAttribute("aria-checked")).toBe("false");
  });

  it("moves tooth focus with arrow keys (roving tabindex)", async () => {
    await renderApp();
    const first = screen.getByRole("checkbox", { name: "Ряд 1, слева, зуб 8" });
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Ряд 1, слева, зуб 7");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Ряд 2, слева, зуб 7");
  });

  it("manual entry selects teeth and flags invalid tokens", async () => {
    await renderApp();
    const input = screen.getByRole("textbox", { name: "Ряд 1, слева" });
    await userEvent.type(input, "2-3, 9");
    expect(screen.getByRole("checkbox", { name: "Ряд 1, слева, зуб 2" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("checkbox", { name: "Ряд 1, слева, зуб 3" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("alert").textContent).toContain("9");
  });

  it("blocks export with a clear message until name and exam are set", async () => {
    await renderApp();
    await userEvent.click(screen.getByRole("button", { name: /Сохранить PDF/ }));
    expect(screen.getByRole("status").textContent).toContain("обязательные");
    await userEvent.type(screen.getByLabelText(/ФИО пациента/), "Тест Тестов");
    await userEvent.click(screen.getByRole("checkbox", { name: "Панорамный снимок зубов (ОПТГ)" }));
    await userEvent.click(screen.getByRole("button", { name: /Сохранить PDF/ }));
    expect(saveDocument).toHaveBeenCalledTimes(1);
    expect(vi.mocked(saveDocument).mock.calls[0]?.[1]).toMatchObject({ patient: { fullName: "Тест Тестов" } });
    expect(screen.getByRole("status").textContent).toContain("Сохранено");
  });

  it("WhatsApp dialog shows normalized digits only", async () => {
    await renderApp();
    await userEvent.type(screen.getByLabelText("Телефон пациента"), "+7 (771) 000-00-00");
    await userEvent.click(screen.getByRole("button", { name: /WhatsApp/ }));
    const dlg = screen.getByRole("dialog");
    expect(within(dlg).getByText("+77710000000")).toBeTruthy();
  });
});
