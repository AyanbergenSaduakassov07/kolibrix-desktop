import * as Checkbox from "@radix-ui/react-checkbox";
import { EXAM_GROUPS, examsForBranch, type BranchId, type ExamGroup } from "../domain";
import type { DraftApi } from "./draft";
import { Section } from "./fields";
import { AlertIcon, CheckIcon } from "./Icons";

const LEFT: ExamGroup[] = ["2d", "combo"];
const RIGHT: ExamGroup[] = ["ent", "analysis"];

function Group({ id, branch, api }: { id: ExamGroup; branch: BranchId; api: DraftApi }) {
  const group = EXAM_GROUPS.find((g) => g.id === id)!;
  const items = examsForBranch(branch).filter((e) => e.group === id);
  const count = items.filter((e) => api.draft.exams.includes(e.id)).length;
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 flex w-full items-baseline justify-between text-[13px] font-semibold uppercase tracking-wide text-navy">
        <span>{group.titleRu}</span>
        {count > 0 && <span className="text-[12px] font-semibold normal-case tracking-normal text-accent">{count}</span>}
      </legend>
      <ul className="space-y-0.5">
        {items.map((e) => {
          const on = api.draft.exams.includes(e.id);
          const cid = `exam-${e.id}`;
          return (
            <li key={e.id}>
              <label htmlFor={cid} className={`flex min-h-[36px] cursor-pointer items-center gap-3 rounded-control px-2 py-1.5 transition-colors ${on ? "bg-accent-soft" : "hover:bg-canvas"}`}>
                <Checkbox.Root
                  id={cid}
                  checked={on}
                  onCheckedChange={() => api.toggleExam(e.id)}
                  className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border border-navy/50 bg-paper text-white transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent"
                >
                  <Checkbox.Indicator><span className="block scale-[0.8]"><CheckIcon /></span></Checkbox.Indicator>
                </Checkbox.Root>
                <span className={`text-[14px] leading-snug ${on ? "font-semibold text-ink" : "text-ink"}`}>{e.labelRu}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

export function Exams({ api }: { api: DraftApi }) {
  const branch = api.draft.branch;
  if (!branch) return null;
  const error = api.shown("examinations");
  return (
    <Section n={3} title="Исследования" hint="Выберите хотя бы одно">
      <div className="grid grid-cols-2 gap-x-8">
        <div className="space-y-6">{LEFT.map((g) => <Group key={g} id={g} branch={branch} api={api} />)}</div>
        <div className="space-y-6">{RIGHT.map((g) => <Group key={g} id={g} branch={branch} api={api} />)}</div>
      </div>
      {error && (
        <p role="alert" className="mt-4 flex items-center gap-1.5 text-[12px] text-danger"><AlertIcon />{error}</p>
      )}
    </Section>
  );
}
