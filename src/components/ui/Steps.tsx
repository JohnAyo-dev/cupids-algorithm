// Accessible progress indicator for onboarding. Announces "Step X of Y" to screen readers.
export function Steps({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-3" aria-label={`Step ${current + 1} of ${total}`}>
      <div className="flex gap-2" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-2 w-8 rounded-full ${i <= current ? "bg-burgundy" : "bg-line"}`} />
        ))}
      </div>
      <span className="sr-only">Step {current + 1} of {total}</span>
    </div>
  );
}
