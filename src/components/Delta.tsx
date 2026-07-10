interface Props {
  label: string;
  value: number;
  colorClass: string;
}

export default function Delta({ label, value, colorClass }: Props) {
  return (
    <div>
      <div className="text-[0.63rem] uppercase tracking-wider font-mono text-parchment-soft dark:text-chalkboard-soft">
        {label}
      </div>
      <div className={`font-mono text-base font-bold ${value === 0 ? "text-parchment-soft dark:text-chalkboard-soft" : colorClass}`}>
        {value > 0 ? `+${value}` : value}
      </div>
    </div>
  );
}
