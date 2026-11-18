import { useId, type ReactNode } from "react";
import { AlertIcon } from "./Icons";

export function Section({ n, title, hint, children }: { n: number; title: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-card border border-line bg-paper p-6">
      <header className="mb-4 flex items-baseline gap-3">
        <span className="text-[13px] font-semibold tabular-nums text-accent" aria-hidden>{String(n).padStart(2, "0")}</span>
        <h2 id={id} className="text-[17px] font-semibold tracking-tight text-navy">{title}</h2>
        {hint && <p className="ml-auto text-[12px] text-muted">{hint}</p>}
      </header>
      {children}
    </section>
  );
}

export function TextField({
  label, value, onChange, onBlur, error, type = "text", autoComplete = "off", inputMode, required, maxLength,
}: {
  label: string; value: string; onChange: (v: string) => void; onBlur: () => void; error?: string | undefined;
  type?: string; autoComplete?: string; inputMode?: "tel" | "text"; required?: boolean; maxLength?: number;
}) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-ink">
        {label}
        {required && <span className="ml-1 text-accent" aria-hidden>*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={`h-10 w-full rounded-control border bg-paper px-3 text-[15px] text-ink transition-colors placeholder:text-muted/60 hover:border-navy/40 ${error ? "border-danger" : "border-line"}`}
      />
      <p id={errId} role={error ? "alert" : undefined} className={`mt-1 flex min-h-[18px] items-center gap-1.5 text-[12px] text-danger ${error ? "" : "invisible"}`}>
        {error && <AlertIcon />}
        {error}
      </p>
    </div>
  );
}
