"use client";

import { useEffect, useRef } from "react";
import { stripHtml } from "@/lib/postHelpers";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  hasError?: boolean;
}

interface ToolbarAction {
  label: string;
  title: string;
  command: string;
  value?: string;
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  { label: "B", title: "Bold", command: "bold" },
  { label: "I", title: "Italic", command: "italic" },
  { label: "U", title: "Underline", command: "underline" },
  { label: "H2", title: "Heading", command: "formatBlock", value: "H2" },
  { label: "P", title: "Paragraph", command: "formatBlock", value: "P" },
  { label: "• List", title: "Bullet List", command: "insertUnorderedList" },
  { label: "1. List", title: "Numbered List", command: "insertOrderedList" },
  { label: "Quote", title: "Blockquote", command: "formatBlock", value: "BLOCKQUOTE" },
  { label: "Clear", title: "Hapus Format", command: "removeFormat" },
];

/**
 * Lightweight contentEditable rich-text editor with basic formatting toolbar.
 */
export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis isi post...",
  hasError = false,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    onChange(stripHtml(html) ? html : "");
  };

  const applyFormat = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const isEmpty = !stripHtml(value);

  return (
    <div
      className={`rounded-field border bg-base-100 overflow-hidden ${
        hasError ? "border-error" : "border-base-content/20"
      }`}
    >
      <div className="flex flex-wrap gap-1 border-b border-base-content/10 bg-base-200/60 p-2">
        {TOOLBAR_ACTIONS.map((action) => (
          <button
            key={action.title}
            type="button"
            title={action.title}
            onMouseDown={(e) => {
              e.preventDefault();
              applyFormat(action.command, action.value);
            }}
            className="btn btn-ghost btn-xs font-semibold"
          >
            {action.label}
          </button>
        ))}
      </div>

      <div className="relative">
        {isEmpty && (
          <span className="pointer-events-none absolute left-3 top-3 text-sm text-base-content/40">
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          onInput={emitChange}
          onBlur={emitChange}
          className="rich-content min-h-44 p-3 text-sm focus:outline-none"
        />
      </div>
    </div>
  );
}
