import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

/** A titled native dialog: Esc closes it and focus stays inside. Mounted only while open. */
export default function Dialog({
  title,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      className="rounded-2xl p-0 border w-[min(32rem,calc(100vw-1.5rem))] backdrop:bg-black/60 bg-parchment-surface border-parchment-border text-parchment-ink dark:bg-chalkboard-surface dark:border-chalkboard-border dark:text-chalkboard-ink"
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 className="font-display text-lg font-bold leading-tight [overflow-wrap:anywhere]">{title}</h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={closeLabel}
            className="shrink-0 p-1.5 rounded-full bg-parchment-alt dark:bg-chalkboard-alt"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export const primaryButton =
  "px-4 py-2 rounded-full text-sm font-semibold text-white bg-substrate dark:bg-substrate-dark dark:text-chalkboard-bg disabled:opacity-40";
export const softButton =
  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-parchment-alt dark:bg-chalkboard-alt text-parchment-ink dark:text-chalkboard-ink";
