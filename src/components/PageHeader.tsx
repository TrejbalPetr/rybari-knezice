export default function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-band">
      <div className="wrap flex flex-wrap items-end justify-between gap-6 py-12 md:py-16">
        <div>
          <h1 className="text-4xl md:text-5xl">{title}</h1>
          {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
