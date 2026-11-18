import { VOLUMES } from "../domain";
import type { DraftApi } from "./draft";
import { Section } from "./fields";
import { CheckIcon } from "./Icons";

export function Volumes({ api }: { api: DraftApi }) {
  return (
    <Section n={2} title="Ориентировочный объём сканирования по возрастанию">
      <div role="group" aria-label="Объём сканирования" className="grid grid-cols-4 gap-2">
        {VOLUMES.map((v) => {
          const on = api.draft.volumes.includes(v.id);
          return (
            <button
              key={v.id}
              type="button"
              aria-pressed={on}
              onClick={() => api.toggleVolume(v.id)}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-control border px-3 text-center text-[13px] font-medium leading-tight transition-colors ${on ? "border-accent bg-accent text-white" : "border-line bg-paper text-ink hover:border-navy/40 hover:bg-accent-soft"}`}
            >
              {on && <CheckIcon />}
              {v.labelRu}
            </button>
          );
        })}
      </div>
    </Section>
  );
}
