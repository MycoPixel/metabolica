interface Props {
  label: string;
  value: number;
  colorClass?: string;
  bold?: boolean;
}

export default function Stat({ label, value, colorClass, bold }: Props) {
  return (
    <div>
      <div className="text-[0.62rem] uppercase tracking-wider font-mono mb-1 text-parchment-soft dark:text-chalkboard-soft">
        {label}
      </div>
      <div
        className={`font-mono font-bold ${bold ? "text-2xl" : "text-lg"} ${
          bold ? colorClass ?? "" : "text-parchment-ink dark:text-chalkboard-ink"
        }`}
      >
        {value > 0 && bold ? `+${value}` : value}
      </div>
    </div>
  );
}
