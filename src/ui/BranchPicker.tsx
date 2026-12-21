import { BRANCHES, type BranchId } from "../domain";

export function BranchPicker({ onPick }: { onPick: (id: BranchId) => void }) {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-8 bg-canvas p-6">
      <h1 className="text-[22px] font-semibold text-navy">Выберите филиал</h1>
      <div className="grid w-full max-w-[720px] grid-cols-2 gap-6">
        {BRANCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onPick(b.id)}
            className="rounded-card border border-line bg-paper p-6 text-left transition-colors hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="block text-[18px] font-semibold text-navy">{b.addressRu}</span>
            <span className="mt-2 block text-[14px] text-ink">{b.deviceRu}</span>
            <span className="mt-1 block text-[13px] text-muted">{b.hoursRu}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
