"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="min-h-[50vh] p-4 sm:p-6 lg:p-8" />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>

      <div className="max-w-xl space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>AI Provider - MiniMax International</CardTitle>
            <CardDescription>
              Configure your MiniMax API key in .env.local at the project root, then restart the dev server.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-slate-50 border rounded-lg p-4 overflow-x-auto leading-relaxed">{`SYNTHE_MINIMAX_API_KEY=your-key-here
SYNTHE_MINIMAX_BASE_URL=https://api.minimax.io/v1
SYNTHE_MINIMAX_MODEL=MiniMax-M2.5`}</pre>
            <p className="text-sm text-slate-500 mt-3">
              Use the SYNTHE_ prefix to avoid conflicts with system environment variables.
              Get your API key from{" "}
              <a
                href="https://platform.minimax.io/user-center/basic-information/interface-key"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline"
              >
                MiniMax Platform
              </a>
              . Without a key, the app runs in demo mode.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              Google Login and user accounts coming in a future update. Sessions are stored locally for now.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Export</CardTitle>
            <CardDescription>
              Documents support Copy, Markdown, PDF, and DOCX export from the document editor.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
