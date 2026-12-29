import Link from "next/link";
import type { ComponentProps } from "react";
import { isExternal } from "@/lib/format";

/** Odkaz z administrace: cizí web otevře na nové kartě. */
export default function SmartLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  if (isExternal(href)) return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
  // Jen vlastní stránky, žádné javascript: apod.
  return <Link href={/^[/#]/.test(href) ? href : "/"} {...props} />;
}
