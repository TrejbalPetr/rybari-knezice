import { Mail, MapPin, Phone } from "lucide-react";
import { getContact } from "@/lib/content";
import { telHref } from "@/lib/format";

export default async function ContactDetails() {
  const c = await getContact();
  const icon = { "aria-hidden": true, className: "mt-1 shrink-0 text-deep" };
  return (
    <address className="grid gap-5 text-lg not-italic">
      <p className="flex gap-4"><Phone {...icon} /><a href={telHref(c.telefon)} className="link">{c.telefon}</a></p>
      <p className="flex gap-4"><Mail {...icon} /><a href={`mailto:${c.email}`} className="link">{c.email}</a></p>
      <p className="flex gap-4">
        <MapPin {...icon} />
        <span>{c.adresa}<br />{c.mesto}{c.mapa && <><br /><a href={c.mapa} target="_blank" rel="noopener noreferrer" className="link">Otevřít na mapě</a></>}</span>
      </p>
    </address>
  );
}
