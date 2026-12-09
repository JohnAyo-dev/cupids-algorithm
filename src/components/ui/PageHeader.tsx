export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="mb-8">
      <h1 className="text-4xl md:text-5xl text-burgundy">{title}</h1>
      {intro && <p className="mt-3 text-muted max-w-2xl text-lg">{intro}</p>}
    </header>
  );
}
