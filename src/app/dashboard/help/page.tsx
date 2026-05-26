"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MAX_UPLOAD_FILE_SIZE_LABEL } from "@/lib/constants";

const FAQ_ITEMS = [
  {
    question: "如何使用 Session 模式？",
    answer:
      "点击「New Session」，上传 PDF、Word、Excel、PPT、URL 或粘贴笔记，选择输出模板后生成文档。每次 Session 会综合所有来源，输出一份结构化文档。",
  },
  {
    question: "支持哪些文件格式？",
    answer: `支持 PDF、DOCX、TXT、Excel（.xlsx/.xls）、PowerPoint（.pptx/.ppt）以及网页 URL 和纯文本笔记。单个文件最大 ${MAX_UPLOAD_FILE_SIZE_LABEL}。`,
  },
  {
    question: "有哪些导出格式？",
    answer:
      "在文档页点击 Export，可复制、下载 Markdown、HTML（卡片化排版）、Word（.docx）或 PDF。HTML 导出适合分享与归档。",
  },
  {
    question: "数据存在哪里？",
    answer:
      "当前版本的文档与 Session 保存在浏览器本地（localStorage），清除浏览器数据可能导致记录丢失。接入个人门户后将支持账号云端同步。",
  },
  {
    question: "Project 模式和会员功能什么时候上线？",
    answer:
      "Project 模式（长期研究、AI 记忆）计划通过个人门户的会员订阅解锁，届时可在门户注册、登录并管理订阅。",
  },
];

export default function HelpPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="min-h-[50vh] p-4 sm:p-6 lg:p-8" />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Help</h1>
          <p className="text-sm text-slate-500 mt-0.5">常见问题与使用说明</p>
        </div>
      </div>

      <div className="max-w-2xl space-y-3">
        {FAQ_ITEMS.map((item) => (
          <Card key={item.question} className="border-slate-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{item.question}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 leading-relaxed">{item.answer}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
