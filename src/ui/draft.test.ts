import { describe, expect, it } from "vitest";
import { EMPTY_DRAFT, toReferral } from "./draft";
import { validateReferral } from "../domain";

const filled = { ...EMPTY_DRAFT, patientName: "Иванов Иван", exams: ["opg" as const], branch: "naurizbay" as const };

describe("toReferral", () => {
  it("maps the draft to a schema-valid referral", () => {
    const r = validateReferral(toReferral(filled, "2026-01-01T00:00:00.000Z"));
    expect(r.ok).toBe(true);
  });

  it("sorts teeth into chart order", () => {
    const out = toReferral({ ...filled, teeth: ["Lb8", "Ua1"] }, "2026-01-01T00:00:00.000Z") as { selectedTeeth: string[] };
    expect(out.selectedTeeth).toEqual(["Ua1", "Lb8"]);
  });

  it("rejects an empty draft (no patient, no examination)", () => {
    expect(validateReferral(toReferral(EMPTY_DRAFT)).ok).toBe(false);
  });

  it("does not mutate the draft", () => {
    const teeth = ["Lb8", "Ua1"] as const;
    toReferral({ ...filled, teeth });
    expect(teeth).toEqual(["Lb8", "Ua1"]);
  });
});
