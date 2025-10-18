'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import EditorJS, { ToolConstructable } from '@editorjs/editorjs'
import Header from '@editorjs/header'
import List from '@editorjs/list'
import Checklist from '@editorjs/checklist'
import Quote from '@editorjs/quote'
import Code from '@editorjs/code'
import InlineCode from '@editorjs/inline-code'
import Marker from '@editorjs/marker'
import Delimiter from '@editorjs/delimiter'
import { createClient } from '@/utils/supabase/client'
import { Input } from '@/components/ui/input'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { 
  SaveIcon, 
  DownloadIcon, 
  ArrowLeftIcon, 
  MenuIcon,
  XIcon
} from 'lucide-react'
import toast from 'react-hot-toast'

interface Page {
  id: string
  title: string
  content: any
  slug: string
  is_published: boolean
}

interface EditorClientProps {
  page: Page
}

export default function EditorClient({ page }: EditorClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const editorRef = useRef<EditorJS | null>(null)
  const [title, setTitle] = useState(page.title)
  const [isSaving, setIsSaving] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  useEffect(() => {
    if (!editorRef.current) {
      const editor = new EditorJS({
        holder: 'editorjs',
        tools: {
          header: {
            class: Header as unknown as ToolConstructable,
            config: {
              levels: [1, 2, 3, 4],
              defaultLevel: 2
            }
          },
          list: {
            class: List,
            inlineToolbar: true,
          },
          checklist: {
            class: Checklist,
            inlineToolbar: true,
          },
          quote: {
            class: Quote,
            inlineToolbar: true,
          },
          code: Code,
          inlineCode: {
            class: InlineCode,
          },
          marker: {
            class: Marker,
          },
          delimiter: Delimiter,
        },
        data: page.content || { blocks: [] },
        placeholder: 'Start writing your note...',
        minHeight: 0,
      })

      editorRef.current = editor
    }

    return () => {
      if (editorRef.current && editorRef.current.destroy) {
        editorRef.current.destroy()
        editorRef.current = null
      }
    }
  }, [page.content])

  const handleSave = async () => {
    if (!editorRef.current) return

    setIsSaving(true)

    try {
      const outputData = await editorRef.current.save()

      const { error } = await supabase
        .from('pages')
        .update({
          title,
          content: outputData,
          updated_at: new Date().toISOString()
        })
        .eq('id', page.id)

      if (error) throw error

      setLastSaved(new Date())
      toast.success('Page saved!')
    } catch (error) {
      console.error('Save error:', error)
      toast.error('Failed to save page')
    } finally {
      setIsSaving(false)
    }
  }

  const handleExportMarkdown = async () => {
    if (!editorRef.current) return

    try {
      const outputData = await editorRef.current.save()
      let markdown = `# ${title}\n\n`

      outputData.blocks.forEach((block: any) => {
        switch (block.type) {
          case 'header':
            markdown += `${'#'.repeat(block.data.level)} ${block.data.text}\n\n`
            break
          case 'paragraph':
            markdown += `${block.data.text}\n\n`
            break
          case 'list':
            block.data.items.forEach((item: string) => {
              markdown += `${block.data.style === 'ordered' ? '1.' : '-'} ${item}\n`
            })
            markdown += '\n'
            break
          case 'quote':
            markdown += `> ${block.data.text}\n\n`
            break
          case 'code':
            markdown += `\`\`\`\n${block.data.code}\n\`\`\`\n\n`
            break
          case 'delimiter':
            markdown += `---\n\n`
            break
          default:
            break
        }
      })

      const blob = new Blob([markdown], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.md`
      a.click()
      URL.revokeObjectURL(url)

      toast.success('Exported as Markdown!')
    } catch (error) {
      console.error('Export error:', error)
      toast.error('Failed to export')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 md:px-8 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-accent rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="size-5" />
            </button>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-mono text-sm border-none focus-visible:ring-0 bg-transparent w-[200px] md:w-[300px]"
              placeholder="Untitled"
            />
          </div>

          <div className="flex items-center gap-2">
            {lastSaved && (
              <span className="text-xs font-mono text-muted-foreground hidden md:block">
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
            <InteractiveHoverButton
              onClick={handleSave}
              disabled={isSaving}
              className="h-10 text-sm font-mono rounded-full hidden md:flex"
            >
              <SaveIcon className="size-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save'}
            </InteractiveHoverButton>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-accent rounded-lg transition-colors md:hidden"
            >
              {sidebarOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Editor */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 md:px-8 py-12">
            <div 
              id="editorjs" 
              className="prose prose-neutral dark:prose-invert max-w-none [&_.ce-block__content]:max-w-none [&_.ce-toolbar__content]:max-w-none"
            />
          </div>
        </div>

        {/* Sidebar - Desktop */}
        <div className="hidden md:block w-64 border-l bg-card/50 p-6 space-y-4">
          <h3 className="font-mono font-semibold text-sm mb-4">Actions</h3>
          <InteractiveHoverButton
            onClick={handleSave}
            disabled={isSaving}
            className="w-full h-10 text-sm font-mono rounded-full"
          >
            <SaveIcon className="size-4 mr-2" />
            Save
          </InteractiveHoverButton>
          <InteractiveHoverButton
            onClick={handleExportMarkdown}
            className="w-full h-10 text-sm font-mono rounded-full"
          >
            <DownloadIcon className="size-4 mr-2" />
            Export MD
          </InteractiveHoverButton>
        </div>

        {/* Sidebar - Mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)}>
            <div 
              className="absolute right-0 top-16 bottom-0 w-64 bg-background border-l p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-mono font-semibold text-sm mb-4">Actions</h3>
              <InteractiveHoverButton
                onClick={() => {
                  handleSave()
                  setSidebarOpen(false)
                }}
                disabled={isSaving}
                className="w-full h-10 text-sm font-mono rounded-full"
              >
                <SaveIcon className="size-4 mr-2" />
                Save
              </InteractiveHoverButton>
              <InteractiveHoverButton
                onClick={() => {
                  handleExportMarkdown()
                  setSidebarOpen(false)
                }}
                className="w-full h-10 text-sm font-mono rounded-full"
              >
                <DownloadIcon className="size-4 mr-2" />
                Export MD
              </InteractiveHoverButton>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}