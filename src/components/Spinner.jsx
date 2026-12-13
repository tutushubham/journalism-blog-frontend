export default function Spinner({ full = false, label = 'Loading' }) {
  return (
    <div role="status" aria-label={label} className={`flex items-center justify-center ${full ? 'min-h-[50vh]' : 'py-16'}`}>
      <span className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 animate-bounce rounded-full bg-signal" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </span>
    </div>
  );
}
