import Link from "next/link";
import { ArrowRight, BookOpen, FileSearch, Layers, Quote, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

const features = [
  {
    icon: Layers,
    title: "Multi-source Input",
    description: "Upload PDFs, URLs, Docs, and prompts. Combine everything in one workspace.",
  },
  {
    icon: FileSearch,
    title: "AI Synthesis",
    description: "AI merges, compares, and extracts key insights across all your sources.",
  },
  {
    icon: Quote,
    title: "Citation-aware Output",
    description: "Every paragraph links back to original sources with expandable references.",
  },
  {
    icon: BookOpen,
    title: "Editable AI Documents",
    description: "Rewrite, expand, shorten, or continue writing with AI assistance.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-indigo-600" />
            <span className="text-lg font-bold">{APP_NAME}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Dashboard</Button>
            </Link>
            <Link href="/session/new">
              <Button size="sm">Start Free</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Turn scattered information into{" "}
            <span className="text-indigo-600">structured knowledge</span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 sm:text-xl">
            Upload PDFs, URLs, Docs and prompts. AI synthesizes them into summaries, notes and articles.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/session/new">
              <Button size="lg" className="w-full sm:w-auto">
                Start Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold text-slate-900">Why Multi-source Synthesis?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">
            Not another chat app. A knowledge workspace that understands relationships between your sources.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="border-0 shadow-md">
                <CardHeader>
                  <feature.icon className="h-8 w-8 text-indigo-600" />
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold text-slate-900">Simple Pricing</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2 max-w-3xl mx-auto">
            <Card className="border-2 border-indigo-600">
              <CardHeader>
                <CardTitle>Free</CardTitle>
                <CardDescription>Perfect for quick synthesis</CardDescription>
                <p className="text-3xl font-bold mt-2">$0</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>✓ Session mode</li>
                  <li>✓ Up to 5 sources per session</li>
                  <li>✓ Basic export (Copy, Markdown)</li>
                  <li>✓ All output templates</li>
                </ul>
                <Link href="/session/new" className="block mt-6">
                  <Button className="w-full">Get Started</Button>
                </Link>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Pro</CardTitle>
                <CardDescription>For long-term research</CardDescription>
                <p className="text-3xl font-bold mt-2">Coming Soon</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>✓ Projects with AI memory</li>
                  <li>✓ Unlimited sources</li>
                  <li>✓ PDF & DOCX export</li>
                  <li>✓ Long context & history</li>
                </ul>
                <Button variant="outline" className="w-full mt-6" disabled>
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {APP_NAME}. AI Knowledge Workspace.
      </footer>
    </div>
  );
}
