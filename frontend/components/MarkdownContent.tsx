"use client";

import dynamic from "next/dynamic";
import remarkGfm from "remark-gfm";

const ReactMarkdown = dynamic(() => import("react-markdown"), {
  loading: () => <p className="markdown-loading">Loading…</p>,
  ssr: false,
});

type MarkdownContentProps = {
  className?: string;
  children: string;
};

export default function MarkdownContent({ className, children }: MarkdownContentProps) {
  const merged = ["plan-markdown", className].filter(Boolean).join(" ");

  return (
    <div className={merged}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}