"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/lib/utils";
import { OUTPUT_TEMPLATES } from "@/lib/constants";

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const documents = useAppStore((s) => s.documents);
  const recentDocs = documents.slice(0, 6);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="min-h-[50vh] p-4 sm:p-6 lg:p-8" />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Welcome back</h1>
        <p className="mt-1 text-slate-600">Synthesize knowledge from multiple sources</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
        <Link href="/session/new">
          <Card className="cursor-pointer transition-shadow hover:shadow-md border-indigo-200 bg-indigo-50/50 h-full">
            <CardHeader>
              <Plus className="h-8 w-8 text-indigo-600" />
              <CardTitle>Create New Session</CardTitle>
              <CardDescription>Upload sources and generate AI documents</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Card className="opacity-60 cursor-not-allowed">
          <CardHeader>
            <Sparkles className="h-8 w-8 text-slate-400" />
            <CardTitle className="text-slate-500">
              Create New Project
              <span className="ml-2 text-xs bg-slate-100 px-2 py-0.5 rounded-full font-normal">Pro</span>
            </CardTitle>
            <CardDescription>Long-term research with AI memory (coming soon)</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Output Templates</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OUTPUT_TEMPLATES.map((template) => (
            <Card key={template.id} className="border-slate-100">
              <CardContent className="p-4">
                <p className="font-medium text-sm">{template.label}</p>
                <p className="text-xs text-slate-500 mt-1">{template.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Recent Documents</h2>
          {recentDocs.length > 0 && (
            <Link href="/dashboard/docs" className="text-sm text-indigo-600 hover:underline">
              View all
            </Link>
          )}
        </div>

        {recentDocs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-600">No documents yet</p>
              <p className="text-sm text-slate-400 mt-1">Create a session to generate your first document</p>
              <Link href="/session/new" className="mt-4">
                <Button size="sm">Start Session</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentDocs.map((doc) => (
              <Link key={doc.id} href={`/document/${doc.id}`}>
                <Card className="cursor-pointer transition-shadow hover:shadow-md h-full">
                  <CardContent className="p-4">
                    <p className="font-medium truncate">{doc.title}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {doc.sourceIds.length} sources · {formatRelativeTime(doc.updatedAt)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
