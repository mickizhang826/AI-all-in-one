import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OUTPUT_TEMPLATES } from "@/lib/constants";

export default function TemplatesPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Templates</h1>
      <p className="text-slate-600 mb-8">Choose an output format when creating a new session</p>

      <div className="grid gap-4 sm:grid-cols-2">
        {OUTPUT_TEMPLATES.map((template) => (
          <Card key={template.id}>
            <CardHeader>
              <CardTitle>{template.label}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Template ID: {template.id}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
