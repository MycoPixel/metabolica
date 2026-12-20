import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API unavailable (insecure context, denied permission): fall back to a hidden textarea.
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function CopyButton({
  icon,
  label,
  copiedLabel,
  getText,
}: {
  icon: ReactNode;
  label: string;
  copiedLabel: string;
  getText: () => string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(getText())) {
          setCopied(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), 1600);
        }
      }}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-parchment-alt dark:bg-chalkboard-alt text-parchment-soft dark:text-chalkboard-soft hover:text-parchment-ink dark:hover:text-chalkboard-ink transition"
    >
      {copied ? <Check size={14} /> : icon}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
