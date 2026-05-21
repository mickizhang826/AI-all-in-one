import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>

      <div className="max-w-xl space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>AI Provider</CardTitle>
            <CardDescription>
              Configure OPENAI_API_KEY in .env.local for real AI synthesis. Without it, demo mode uses mock responses.
            </CardDescription>
          </CardHeader>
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
