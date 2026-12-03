export function Tier1Badge({ short = false }: { short?: boolean }) {
  return (
    <span className="font-mono text-[13px] bg-green/20 text-green border border-green/30 px-2 py-0.5 rounded font-bold whitespace-nowrap">
      {short ? 'TIER 1' : 'TIER 1 · Pewniak'}
    </span>
  );
}

export function ProgressBar({ value, total, thin = false }: { value: number; total: number; thin?: boolean }) {
  return (
    <div className={`w-full bg-panel border border-line ${thin ? 'h-1.5' : 'h-2'} rounded-full overflow-hidden`}>
      <div
        className="bg-amber h-full transition-all duration-300"
        style={{ width: `${total ? (value / total) * 100 : 0}%` }}
      />
    </div>
  );
}
