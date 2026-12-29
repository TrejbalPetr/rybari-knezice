import { getContact } from "@/lib/content";

export default async function BoardList() {
  const { vybor } = await getContact();
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {vybor.map((v) => (
        <div key={v.jmeno} className="rounded-br-[28px] border-l-[3px] border-accent bg-white px-5 py-4">
          <dt className="text-muted">{v.funkce}</dt>
          <dd className="wide text-xl">{v.jmeno}</dd>
        </div>
      ))}
    </dl>
  );
}
