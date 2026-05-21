"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface DocumentEditorProps {
  content: string;
  onChange?: (html: string, text: string) => void;
  onSelectionChange?: (text: string, rect: DOMRect | null) => void;
  className?: string;
}

export function DocumentEditor({ content, onChange, onSelectionChange, className }: DocumentEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Start editing your document..." }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-slate max-w-none focus:outline-none min-h-[400px] px-1",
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
    if (editor && content && editor.isEmpty) {
      editor.commands.setContent(content);
    }
  }, [editor, content]);

  return (
    <div className={cn("rounded-lg border border-slate-200 bg-white p-4 sm:p-6", className)}>
      <EditorContent editor={editor} />
    </div>
  );
}

export function useDocumentEditor() {
  return useEditor;
}
