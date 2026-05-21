"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/lib/utils";
import { OUTPUT_TEMPLATES } from "@/lib/constants";

export default function DocsPage() {
  const documents = useAppStore((s) => s.documents);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Recent Documents</h1>

      {documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <FileText className="h-12 w-12 text-slate-300 mb-4" />
            <p className="text-slate-600">No documents yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => {
            const template = OUTPUT_TEMPLATES.find((t) => t.id === doc.template);
            return (
              <Link key={doc.id} href={`/document/${doc.id}`}>
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{doc.title}</p>
                      <p className="text-sm text-slate-500">
                        {template?.label} · {doc.sourceIds.length} sources · {formatRelativeTime(doc.updatedAt)}
                      </p>
                    </div>
                    <FileText className="h-5 w-5 text-slate-400" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
