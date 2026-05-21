"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Citation } from "@/lib/types";

interface CitationPanelProps {
  citations: Citation[];
}

export function CitationPanel({ citations }: CitationPanelProps) {
  const [selected, setSelected] = useState<Citation | null>(null);

  return (
    <>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Citations</h3>
        {citations.map((cite, index) => (
          <button
            key={cite.id}
            onClick={() => setSelected(cite)}
            className="w-full text-left"
          >
            <Card className="hover:border-indigo-300 transition-colors">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary">[{index + 1}]</Badge>
                  <span className="text-xs font-medium truncate">{cite.sourceTitle}</span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{cite.text}</p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.sourceTitle}</DialogTitle>
          </DialogHeader>
          <div className="mt-2 rounded-lg bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
            {selected?.text}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
