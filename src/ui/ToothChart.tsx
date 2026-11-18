import { useRef, useState, type KeyboardEvent } from "react";
import { TOOTH_KEYS, parseToothList, type ToothHalf, type ToothKey } from "../domain";
import type { DraftApi } from "./draft";
import { Section } from "./fields";

const ROWS: ReadonlyArray<{ row: 1 | 2; left: ToothHalf; right: ToothHalf }> = [
  { row: 1, left: "Ua", right: "Ub" },
  { row: 2, left: "La", right: "Lb" },
];
const HALVES: ReadonlyArray<{ half: ToothHalf; label: string }> = [
  { half: "Ua", label: "Ряд 1, слева" },
  { half: "Ub", label: "Ряд 1, справа" },
  { half: "La", label: "Ряд 2, слева" },
  { half: "Lb", label: "Ряд 2, справа" },
];

const rowOf = (k: ToothKey) => (k[0] === "U" ? 1 : 2);
const sideOf = (k: ToothKey) => (k[1] === "a" ? "слева" : "справа");
export const toothLabel = (k: ToothKey) => `Ряд ${rowOf(k)}, ${sideOf(k)}, зуб ${k[2]}`;

function Cell({ k, on, tab, onToggle, onKey, refCb }: {
  k: ToothKey; on: boolean; tab: boolean; onToggle: () => void; onKey: (e: KeyboardEvent) => void; refCb: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={refCb}
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={toothLabel(k)}
      tabIndex={tab ? 0 : -1}
      onClick={onToggle}
      onKeyDown={onKey}
      className={`flex h-11 min-w-0 flex-1 items-center justify-center rounded-control border text-[15px] font-semibold tabular-nums transition-colors ${on ? "border-accent bg-accent text-white" : "border-line bg-paper text-ink hover:border-navy/50 hover:bg-accent-soft"}`}
    >
      {k[2]}
    </button>
  );
}

function ManualEntry({ api }: { api: DraftApi }) {
  const [text, setText] = useState<Record<ToothHalf, string>>({ Ua: "", Ub: "", La: "", Lb: "" });
  const [badBy, setBadBy] = useState<Record<ToothHalf, string[]>>({ Ua: [], Ub: [], La: [], Lb: [] });
  const invalid = HALVES.flatMap(({ half }) => badBy[half]);

  const apply = (half: ToothHalf, value: string) => {
    setText((t) => ({ ...t, [half]: value }));
    const { teeth, invalid: bad } = parseToothList(half, value);
    setBadBy((b) => ({ ...b, [half]: bad }));
    const others = api.draft.teeth.filter((k) => !k.startsWith(half));
    api.setTeeth([...others, ...teeth]);
  };

  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="mb-2 text-[12px] text-muted">Или введите номера вручную: «1, 3, 5-7»</p>
      <div className="grid grid-cols-4 gap-3">
        {HALVES.map(({ half, label }) => (
          <label key={half} className="block text-[12px] font-medium text-ink">
            {label}
            <input
              value={text[half]}
              onChange={(e) => apply(half, e.target.value)}
              inputMode="numeric"
              className="mt-1 h-10 w-full rounded-control border border-line bg-paper px-3 text-[14px] hover:border-navy/40"
            />
          </label>
        ))}
      </div>
      <p role={invalid.length ? "alert" : undefined} className={`mt-2 min-h-[18px] text-[12px] text-danger ${invalid.length ? "" : "invisible"}`}>
        {invalid.length ? `Не распознано: ${invalid.join(", ")}. Допустимы цифры 1–8 и диапазоны 2-5.` : ""}
      </p>
    </div>
  );
}

export function ToothChart({ api }: { api: DraftApi }) {
  const refs = useRef(new Map<ToothKey, HTMLButtonElement>());
  const [focusKey, setFocusKey] = useState<ToothKey>(TOOTH_KEYS[0]);

  const move = (from: ToothKey, e: KeyboardEvent) => {
    const i = TOOTH_KEYS.indexOf(from);
    const col = i % 16;
    let next = i;
    if (e.key === "ArrowRight") next = col < 15 ? i + 1 : i;
    else if (e.key === "ArrowLeft") next = col > 0 ? i - 1 : i;
    else if (e.key === "ArrowDown") next = i < 16 ? i + 16 : i;
    else if (e.key === "ArrowUp") next = i >= 16 ? i - 16 : i;
    else if (e.key === "Home") next = i - col;
    else if (e.key === "End") next = i - col + 15;
    else return;
    e.preventDefault();
    const k = TOOTH_KEYS[next]!;
    setFocusKey(k);
    refs.current.get(k)?.focus();
  };

  const cell = (k: ToothKey) => (
    <Cell
      key={k}
      k={k}
      on={api.draft.teeth.includes(k)}
      tab={k === focusKey}
      onToggle={() => { setFocusKey(k); api.toggleTooth(k); }}
      onKey={(e) => move(k, e)}
      refCb={(el) => { if (el) refs.current.set(k, el); else refs.current.delete(k); }}
    />
  );

  return (
    <Section n={3} title="Зубы" hint={api.draft.teeth.length ? `Выбрано: ${api.draft.teeth.length}` : "Нажмите на зуб; стрелки перемещают фокус"}>
      <div role="group" aria-label="Схема зубов" className="mx-auto max-w-[720px]">
        {ROWS.map(({ row, left, right }, r) => (
          <div key={row} className={`flex items-stretch ${r === 1 ? "border-t border-line pt-2 mt-2" : ""}`}>
            <div className="flex flex-1 gap-1.5 pr-2.5">{TOOTH_KEYS.filter((k) => k.startsWith(left)).map(cell)}</div>
            <div className="w-px bg-navy/30" aria-hidden />
            <div className="flex flex-1 gap-1.5 pl-2.5">{TOOTH_KEYS.filter((k) => k.startsWith(right)).map(cell)}</div>
          </div>
        ))}
      </div>
      <ManualEntry api={api} />
    </Section>
  );
}
