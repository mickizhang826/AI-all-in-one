"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface DocumentEditorProps {
  content: string;
  onChange?: (html: string, text: string) => void;
  onSelectionChange?: (text: string, rect: DOMRect | null) => void;
  className?: string;
}

export function DocumentEditor({ content, onChange, onSelectionChange, className }: DocumentEditorProps) {
  const lastContentRef = useRef(content);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Start editing your document..." }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "document-editor prose prose-slate max-w-none focus:outline-none min-h-[480px] px-1",
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML(), editor.getText());
    },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection;
      if (from === to) {
        onSelectionChange?.("", null);
        return;
      }
      const text = editor.state.doc.textBetween(from, to);
      const coords = editor.view.coordsAtPos(from);
      const rect = new DOMRect(coords.left, coords.top, coords.right - coords.left, coords.bottom - coords.top);
      onSelectionChange?.(text, rect);
    },
  });

  useEffect(() => {
    if (!editor || !content) return;
    if (content === lastContentRef.current) return;
    lastContentRef.current = content;
    editor.commands.setContent(content, { emitUpdate: false });
  }, [editor, content]);

  return (
    <div className={cn("document-shell rounded-xl border border-slate-200 bg-white p-4 sm:p-8 shadow-sm", className)}>
      <EditorContent editor={editor} />
    </div>
  );
}
