import logo from "../assets/kolibrix-logo.svg";
import { getBranchById, type BranchId } from "../domain";

export function Header({ onNew, canReset, branch, onChangeBranch }: {
  onNew: () => void; canReset: boolean; branch: BranchId; onChangeBranch: () => void;
}) {
  const info = getBranchById(branch);
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-paper px-6">
      <img src={logo} alt="kolibrix" className="h-8 w-auto" draggable={false} />
      <span className="h-5 w-px bg-line" aria-hidden />
      <h1 className="text-[15px] font-semibold tracking-tight text-ink">Направление на диагностику</h1>
      <button
        type="button"
        onClick={onChangeBranch}
        title="Сменить филиал (выбранные исследования сбросятся)"
        className="rounded-control border border-line px-3 py-1.5 text-[13px] font-semibold text-navy transition-colors hover:bg-accent-soft"
      >
        Филиал: {info?.addressRu}
      </button>
      <button
        type="button"
        onClick={onNew}
        disabled={!canReset}
        className="ml-auto rounded-control px-3 py-1.5 text-[13px] font-semibold text-navy transition-colors hover:bg-accent-soft disabled:text-muted/60 disabled:hover:bg-transparent"
      >
        Новое направление
      </button>
    </header>
  );
}
