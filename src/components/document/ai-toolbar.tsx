"use client";

import { Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AiToolbarProps {
  position: { top: number; left: number } | null;
  onAction: (action: string) => void;
  isLoading?: boolean;
}

const actions = [
  { id: "rewrite", label: "Rewrite" },
  { id: "shorter", label: "Shorter" },
  { id: "longer", label: "Longer" },
  { id: "formal", label: "More Formal" },
  { id: "simplify", label: "Simplify" },
];

export function AiToolbar({ position, onAction, isLoading }: AiToolbarProps) {
  if (!position) return null;

  return (
    <div
      className="fixed z-50 flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
      style={{ top: position.top - 48, left: position.left }}
    >
      <Wand2 className="h-4 w-4 text-indigo-600 ml-2" />
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin mx-2" />
      ) : (
        actions.map((action) => (
          <Button
            key={action.id}
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2"
            onClick={() => onAction(action.id)}
          >
            {action.label}
          </Button>
        ))
      )}
    </div>
  );
}
