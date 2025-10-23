// app/(editor)/NotionEditor.tsx  (or pages)
/* eslint-disable react/jsx-no-bind */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

/* --- Novel UI components (command, bubble, floating menus, root/content) --- */
import {
  EditorRoot,
  EditorContent as NovelEditorContent,
  EditorCommand,
  EditorCommandItem,
  EditorCommandEmpty,
  EditorBubble,
  EditorBubbleItem,
} from "novel";

/* --- Tiptap (actual editor) --- */
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import TextAlign from "@tiptap/extension-text-align";

/* optional highlighting engine for code blocks */
import { createLowlight } from "lowlight";

/* icons + tiny UI */
import { SaveIcon, DownloadIcon, ArrowLeftIcon, BoldIcon, ItalicIcon, LinkIcon, ImageIcon, ListIcon, HashIcon, QuoteIcon, CodeIcon } from "lucide-react";
import toast from "react-hot-toast";

/* Minimal CSS: you must provide your own theme/tailwind or import novel styles */
import "./novel-editor.css";

const lowlight = createLowlight();

/* --------- Helper: slash menu items (commands call editor) ---------- */
const SLASH_ITEMS = (editor?: Editor) => ([
  { id: "h1", label: "Heading 1", desc: "Big title", run: () => editor?.chain().focus().toggleHeading({ level: 1 }).run() },
  { id: "h2", label: "Heading 2", desc: "Section title", run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
  { id: "bul", label: "Bulleted list", desc: "Start bullet list", run: () => editor?.chain().focus().toggleBulletList().run() },
  { id: "num", label: "Numbered list", desc: "Start numbered list", run: () => editor?.chain().focus().toggleOrderedList().run() },
  { id: "quote", label: "Quote", desc: "Insert quote", run: () => editor?.chain().focus().toggleBlockquote().run() },
  { id: "code", label: "Code block", desc: "Insert code block", run: () => editor?.chain().focus().toggleCodeBlock().run() },
  { id: "img", label: "Image", desc: "Insert image", run: () => editor?.chain().focus().setImage({ src: "" }).run() },
  { id: "table", label: "Table 3×3", desc: "Insert table", run: () => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
]);

/* ---------- JSON -> simple Markdown (best-effort) ------------ */
function jsonToMarkdown(title: string, json: any) {
  if (!json) return `# ${title}\n\n`;
  const walk = (node: any): string => {
    if (!node) return "";
    if (node.type === "paragraph") return (node.content || []).map((c:any)=>c.text||"").join("") + "\n\n";
    if (node.type === "heading") return `${"#".repeat(node.attrs?.level||1)} ${(node.content||[]).map((c:any)=>c.text||"").join("")}\n\n`;
    if (node.type === "bulletList") return (node.content||[]).map((li:any)=>`- ${((li.content||[])[0]?.content||[]).map((c:any)=>c.text||"").join("")}`).join("\n") + "\n\n";
    if (node.type === "orderedList") return (node.content||[]).map((li:any,i:number)=>`${i+1}. ${((li.content||[])[0]?.content||[]).map((c:any)=>c.text||"").join("")}`).join("\n") + "\n\n";
    if (node.type === "codeBlock") return "```\n" + (node.content||[]).map((c:any)=>c.text||"").join("") + "\n```\n\n";
    if (node.type === "image") return `![image](${node.attrs?.src})\n\n`;
    return (node.content || []).map(walk).join("");
  };
  return `# ${title}\n\n` + (json.content||[]).map(walk).join("");
}

/* ------------------ Main component ------------------ */
type Page = { id?: string; title?: string; content?: any };

export default function NotionEditor({ page }: { page?: Page }) {
  const router = useRouter();
  const [title, setTitle] = useState(page?.title || "Untitled");
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [isSaving, setIsSaving] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1,2,3] } }),
      CodeBlockLowlight.configure({ lowlight }),
      Placeholder.configure({ placeholder: "Type / for blocks, @ for mentions" }),
      Link.configure({ openOnClick: false }),
      Image.configure({ inline: false }),
      Table.configure({ resizable: true }),
      TableRow, TableCell, TableHeader,
      TaskList, TaskItem,
      BulletList, OrderedList,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: page?.content ?? undefined,
    onUpdate: () => setSaveStatus("Unsaved changes"),
  });

  /* keyboard shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!editor) return;
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase()==="b") { e.preventDefault(); editor.chain().focus().toggleBold().run(); }
      if (e.key.toLowerCase()==="i") { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }
      if (e.key.toLowerCase()==="k") { e.preventDefault(); setOpenLink(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editor]);

  /* paste images */
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (!editor) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image")) {
          const file = item.getAsFile();
          if (!file) continue;
          const reader = new FileReader();
          reader.onload = () => editor.chain().focus().setImage({ src: reader.result as string }).run();
          reader.readAsDataURL(file);
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [editor]);

  /* simple autosave every 20s (replace with diff logic) */
  useEffect(() => {
    if (!editor) return;
    const id = setInterval(() => {
      setIsSaving(true);
      setSaveStatus("Saving...");
      // place your save logic here (api/supabase)
      // fake delay:
      setTimeout(()=>{ setIsSaving(false); setSaveStatus("Saved"); }, 600);
    }, 20000);
    return () => clearInterval(id);
  }, [editor]);

  /* link apply */
  const applyLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: linkUrl, target: "_blank" }).run();
    setOpenLink(false); setLinkUrl("");
  };

  /* exports */
  const exportMD = () => {
    if (!editor) return;
    const json = editor.getJSON();
    const md = jsonToMarkdown(title, json);
    const blob = new Blob([md], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/\s+/g,"-").toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("Exported MD");
  };

  const exportJSON = () => {
    if (!editor) return;
    const json = JSON.stringify({ title, content: editor.getJSON() }, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/\s+/g,"-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("Exported JSON");
  };

  /* slash handler: very small: open on "/" and run command */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/") { setSlashOpen(true); setSlashQuery(""); }
      if (e.key === "Escape") setSlashOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands = SLASH_ITEMS(editor);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* topbar */}
      <div className="sticky top-0 z-40 border-b bg-background/80 p-3 flex items-center gap-4">
        <button onClick={() => router.push("/dashboard")} aria-label="back"><ArrowLeftIcon/></button>
        <input value={title} onChange={(e)=>setTitle(e.target.value)} onBlur={()=>{/* call save if needed */}} className="bg-transparent border-none focus:outline-none font-medium" />
        <div className="ml-auto flex items-center gap-2">
          <button onClick={exportMD} title="Export markdown"><DownloadIcon/></button>
          <button onClick={exportJSON} title="Export JSON"><DownloadIcon/></button>
          <button onClick={()=>{/* implement save hook */}} title="Save"><SaveIcon/></button>
        </div>
      </div>

      <div className="flex flex-1">
        <div className="flex-1 max-w-3xl mx-auto p-6">
          {/* Novel root wraps content & UI primitives */}
          <EditorRoot>
            {/* We put the Tiptap EditorContent inside Novel's EditorContent wrapper for styling/slots */}
            <NovelEditorContent>
              {/* Top inline toolbar / block toolbar (minimal) */}
              <div className="mb-3 flex gap-2">
                <button onClick={() => editor?.chain().focus().toggleHeading({level:1}).run()} title="H1"><HashIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleBulletList().run()} title="Bullet"><ListIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleOrderedList().run()} title="Numbered"><ListIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleBlockquote().run()} title="Quote"><QuoteIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleCodeBlock().run()} title="Code"><CodeIcon/></button>
                <button onClick={() => editor?.chain().focus().setImage({src:""}).run()} title="Image"><ImageIcon/></button>
              </div>

              {/* Actual tiptap content */}
              <EditorContent editor={editor} />
              
              {/* Novel command (slash) */}
              <EditorCommand className="z-50">
                <EditorCommandEmpty>No results</EditorCommandEmpty>
                {commands.filter(c => c.label.toLowerCase().includes(slashQuery.toLowerCase())).map(c => (
                  <EditorCommandItem key={c.id} value={c.label} onCommand={() => { c.run(); setSlashOpen(false); }}>
                    <div className="p-2">
                      <div className="font-medium">{c.label}</div>
                      <div className="text-xs text-muted-foreground">{c.desc}</div>
                    </div>
                  </EditorCommandItem>
                ))}
              </EditorCommand>

              {/* Selection bubble (Novel) */}
              <EditorBubble>
                <EditorBubbleItem onSelect={(ed:any)=>ed.chain().focus().toggleBold().run()}><BoldIcon/></EditorBubbleItem>
                <EditorBubbleItem onSelect={(ed:any)=>ed.chain().focus().toggleItalic().run()}><ItalicIcon/></EditorBubbleItem>
                <EditorBubbleItem onSelect={()=>setOpenLink(true)}><LinkIcon/></EditorBubbleItem>
              </EditorBubble>

              {/* Floating block menu */}
              <EditorBubble>
                <button onClick={() => editor?.chain().focus().toggleHeading({level:2}).run()} title="H2"><HashIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleBulletList().run()} title="Bullet"><ListIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleBlockquote().run()} title="Quote"><QuoteIcon/></button>
                <button onClick={() => editor?.chain().focus().toggleCodeBlock().run()} title="Code"><CodeIcon/></button>
              </EditorBubble>
            </NovelEditorContent>
          </EditorRoot>
        </div>

        {/* right sidebar (desktop) */}
        <aside className="hidden md:block w-64 border-l p-4">
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">Status: {saveStatus}</div>
            <button className="w-full" onClick={exportMD}>Export MD</button>
            <button className="w-full" onClick={exportJSON}>Export JSON</button>
          </div>
        </aside>
      </div>

      {/* link modal */}
      {openLink && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40">
          <div className="bg-white p-4 rounded">
            <input value={linkUrl} onChange={(e)=>setLinkUrl(e.target.value)} placeholder="https://..." />
            <div className="flex gap-2 mt-2">
              <button onClick={applyLink}>Apply</button>
              <button onClick={()=>{ setOpenLink(false); setLinkUrl(""); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
