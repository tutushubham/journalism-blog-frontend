export default function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="mb-10 max-w-2xl">
      {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent-600 dark:text-accent-400">{eyebrow}</p>}
      <h1 className="font-display text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">{title}</h1>
      {children && <div className="mt-4 text-lg text-stone-600 dark:text-stone-400">{children}</div>}
    </header>
  );
}
