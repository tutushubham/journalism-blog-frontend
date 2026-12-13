export default function Spinner({ full = false, label = 'Loading' }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`flex items-center justify-center ${full ? 'min-h-[50vh]' : 'py-12'}`}
    >
      <span className="size-8 animate-spin rounded-full border-2 border-stone-300 border-t-accent-500 dark:border-stone-700 dark:border-t-accent-400" />
    </div>
  );
}
