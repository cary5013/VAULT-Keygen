import { HTMLAttributes, forwardRef } from "react";
import { clsx } from "@/lib/clsx";

export const Card = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { tinted?: boolean; flat?: boolean; interactive?: boolean }
>(({ className, tinted, flat, interactive, ...props }, ref) => (
  <div
    ref={ref}
    className={clsx(
      tinted ? "card-tinted" : flat ? "card-flat" : "card",
      interactive && "card-interactive",
      className
    )}
    {...props}
  />
));
Card.displayName = "Card";

export function CardHeader({ title, subtitle, icon, action }: { title: string; subtitle?: string; icon?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
      <div className="flex items-start gap-3">
        {icon && <div className="mt-0.5 accent-text">{icon}</div>}
        <div>
          <h3 className="text-[15px] font-semibold text-vault-bright tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-vault-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
