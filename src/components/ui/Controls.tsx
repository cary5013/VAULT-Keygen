import { InputHTMLAttributes } from "react";
import { clsx } from "@/lib/clsx";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx("input focus-ring", className)} {...props} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 group focus-ring rounded-full"
    >
      <span
        className={clsx(
          "relative inline-flex h-[24px] w-[42px] items-center rounded-full transition-colors duration-300 border",
          checked ? "border-transparent" : "bg-white/[0.08] border-[var(--border)]"
        )}
        style={checked ? { background: "var(--accent)" } : undefined}
      >
        <span
          className={clsx(
            "inline-block h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out",
            checked ? "translate-x-[21px]" : "translate-x-[2px]"
          )}
        />
      </span>
      {label && <span className="text-sm text-vault-text group-hover:text-vault-bright transition-colors">{label}</span>}
    </button>
  );
}

export function Slider({
  value, min, max, step = 1, onChange
}: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className="relative h-5 flex items-center">
      <div className="absolute inset-x-0 h-1.5 rounded-full bg-white/[0.08]" />
      <div className="absolute h-1.5 rounded-full" style={{ width: `${percent}%`, background: "var(--accent)" }} />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="relative w-full appearance-none bg-transparent cursor-pointer focus-ring
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-soft
          [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110"
      />
    </div>
  );
}

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "bright" | "outline" }) {
  if (tone === "bright") {
    return <span className="badge badge-accent">{children}</span>;
  }
  return <span className={clsx("badge", tone === "outline" && "bg-transparent")}>{children}</span>;
}
