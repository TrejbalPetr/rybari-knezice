import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import SmartLink from "./SmartLink";
import { slugify, toText } from "@/lib/format";

/** Text z administrace. Nadpisy 2. úrovně mají kotvu, dá se na ně odkázat. */
export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }: { children?: ReactNode }) => <h2 id={slugify(toText(children))}>{children}</h2>,
          a: ({ href = "", children }: { href?: string; children?: ReactNode }) =>
            /^(mailto|tel):/.test(href) ? <a href={href}>{children}</a> : <SmartLink href={href}>{children}</SmartLink>,
          table: ({ children }: { children?: ReactNode }) => (
            <div className="overflow-x-auto"><table>{children}</table></div>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
