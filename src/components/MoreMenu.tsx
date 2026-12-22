import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface MenuItem {
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  /** Set for on/off items. */
  pressed?: boolean;
}

/** The less frequent actions of a step, behind a "⋯" button. */
export default function MoreMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation(); // Esc closes the menu first, not presentation mode.
        setOpen(false);
        trigger.current?.focus();
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget && setOpen(false)}
    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={label}
        title={label}
        className="flex items-center justify-center w-9 h-8 rounded-full bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft"
      >
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-30 w-max min-w-[13rem] rounded-xl border p-1 shadow-lg bg-parchment-surface border-parchment-border dark:bg-chalkboard-surface dark:border-chalkboard-border">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={item.disabled}
              aria-pressed={item.pressed}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className="flex w-full items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm text-parchment-ink dark:text-chalkboard-ink hover:bg-parchment-alt dark:hover:bg-chalkboard-alt disabled:opacity-50"
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
