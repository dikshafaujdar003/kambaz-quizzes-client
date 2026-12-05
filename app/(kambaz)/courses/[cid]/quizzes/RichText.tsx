"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import "react-quill-new/dist/quill.snow.css";
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
const HTML_TAG = /<\/?[a-z][\s\S]*>/i;
const toolbar = [
  [{ header: [1, 2, false] }],
  ["bold", "italic", "underline"],
  [{ list: "ordered" }, { list: "bullet" }],
  ["link", "code-block"],
  ["clean"],
];
export function isBlankRichText(html: string) {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() === "";
}
export function RichTextEditor({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div id={id} className="bg-white">
      <ReactQuill theme="snow" value={value} onChange={onChange} modules={{ toolbar }} />
    </div>
  );
}
export function RichTextView({ html, className = "" }: { html: string; className?: string }) {
  const isHtml = HTML_TAG.test(html);
  const [safe, setSafe] = useState("");
  useEffect(() => {
    if (!isHtml) return;
    let active = true;
    import("dompurify").then(({ default: DOMPurify }) => {
      if (active) setSafe(DOMPurify.sanitize(html));
    });
    return () => {
      active = false;
    };
  }, [html, isHtml]);
  if (!isHtml) {
    return <p className={`whitespace-pre-wrap ${className}`}>{html}</p>;
  }
  return (
    <div
      className={`wd-rich-text [&_a]:text-blue-600 [&_a]:underline [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6 ${className}`}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
