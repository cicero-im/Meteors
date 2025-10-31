'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlateEditor } from '@/components/editor/plate-editor'
import type { Value } from 'platejs'
import { createClient } from '@/utils/supabase/client'
import { debounce } from 'lodash'
import toast from 'react-hot-toast'
import { Navbar } from '@/components/Navbar'
import { Meteors } from '@/components/ui/meteors'
import { User } from '@supabase/supabase-js'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { ArrowLeft, ChevronLeft, ChevronRight, CopySlash, Slash, SlashIcon } from "lucide-react"
import { Playfair_Display } from "next/font/google"

const playfair = Playfair_Display({
    subsets: ["latin"],
    weight: "900",
    variable: "--font-playfair",
});

interface DocumentEditorProps {
  initialValue: Value
  pageId: string
  title: string
}

export function DocumentEditor({ initialValue, pageId, title }: DocumentEditorProps) {
  const router = useRouter()
  const supabase = createClient()
  const contentRef = useRef<Value>(initialValue)
  const isSavingRef = useRef(false)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved')
  const [isClient, setIsClient] = useState(false)
  const [user, setUser] = useState<User | null>(null)
    
  const [editableTitle, setEditableTitle] = useState(title);
const [isEditingTitle, setIsEditingTitle] = useState(false);

  // Wait for client-side hydration
  useEffect(() => {
    setIsClient(true)
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    fetchUser()
  }, [supabase])

  // Save to localStorage
  const saveToLocalStorage = useCallback((content: Value) => {
    try {
      localStorage.setItem(`editor-${pageId}`, JSON.stringify(content))
    } catch (error) {
      console.error('Failed to save to localStorage:', error)
    }
  }, [pageId])

  // Save to Supabase
  const saveToSupabase = useCallback(async (content: Value) => {
    if (isSavingRef.current) return

    isSavingRef.current = true
    setSaveStatus('saving')
    
    try {
      const { error } = await supabase
        .from('pages')
        .update({ 
          content: content, // Store the array directly, not wrapped in nodes
          updated_at: new Date().toISOString()
        })
        .eq('id', pageId)

      if (error) {
        console.error('Failed to save:', error)
        setSaveStatus('error')
        toast.error('Failed to save changes')
      } else {
        setSaveStatus('saved')
      }
    } catch (error) {
      console.error('Save error:', error)
      setSaveStatus('error')
    } finally {
      isSavingRef.current = false
    }
  }, [pageId, supabase])

  // Debounced save function (saves to both localStorage and Supabase)
  const debouncedSave = useRef(
    debounce((content: Value) => {
      saveToLocalStorage(content)
      saveToSupabase(content)
      console.log(content)
    }, 1000)
  ).current

  const debouncedTitleSave = useRef(
  debounce(async (newTitle: string) => {
    try {
      const { error } = await supabase
        .from('pages')
        .update({
          title: newTitle,
          updated_at: new Date().toISOString(),
        })
        .eq('id', pageId);

      if (error) throw error;
      toast.success('Title updated');
    } catch (err) {
      console.error('Title update failed:', err);
      toast.error('Failed to update title');
    }
  }, 1000)
).current;

  // Handle content change
  const [content, setContent] = useState<Value>(initialValue);

const handleChange = useCallback(
  (newValue: Value) => {
    setContent(newValue);            // ✅ triggers React state update
    contentRef.current = newValue;
    debouncedSave(newValue);
  },
  [debouncedSave]
);


  // Force save (for Cmd/Ctrl+S)
  const forceSave = useCallback(() => {
    debouncedSave.cancel()
    saveToLocalStorage(contentRef.current)
    saveToSupabase(contentRef.current)
    console.log(contentRef.current)
    toast.success('Saved!')
  }, [saveToLocalStorage, saveToSupabase, debouncedSave])

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        forceSave()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [forceSave])

  // Load from localStorage on mount (if exists and newer)
  useEffect(() => {
  try {
    const saved = localStorage.getItem(`editor-${pageId}`);
    if (saved) {
      const savedContent = JSON.parse(saved) as Value;
      setContent(savedContent);
      contentRef.current = savedContent;
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
  }
}, [pageId]);


  // Save on unmount
  useEffect(() => {
    return () => {
      debouncedSave.flush()
    }
  }, [debouncedSave])

  return (
    <div className="min-h-screen bg-background">
      {/* <div className="sticky top-5 z-50">
            <Navbar />
        </div> */}
      <div className="relative w-full h-full">
        <Meteors number={30} />
        <div className="max-w-full md:max-w-4xl mx-auto px-4 py-8 relative z-10">
          <div className="flex flex-col gap-2 border-b border-border pb-6 mb-10">
  {/* Breadcrumb Navigation */}
  <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono">
    <ArrowLeft
      className="h-4 w-4 cursor-pointer hover:text-foreground transition"
      onClick={() => router.push('/dashboard')}
    />
    <span
      className="cursor-pointer hover:underline underline-offset-4"
      onClick={() => router.push('/dashboard')}
    >
      Dashboard
    </span>
    <ChevronRight className="h-4 w-4 text-muted-foreground" />
    <BreadcrumbPage className="text-foreground font-medium">
      {editableTitle}
    </BreadcrumbPage>
  </div>

  {/* Title Section */}
  <div className="mt-3">
    {isEditingTitle ? (
      <input
        type="text"
        value={editableTitle}
        autoFocus
        onChange={(e) => {
          setEditableTitle(e.target.value);
          debouncedTitleSave(e.target.value);
        }}
        onBlur={() => setIsEditingTitle(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setIsEditingTitle(false);
        }}
        className={`w-full text-5xl font-bold bg-transparent border-b border-border focus:outline-none focus:border-primary transition-all ${playfair.className}`}
      />
    ) : (
      <h1
        className={`text-5xl font-bold tracking-tight cursor-text hover:opacity-80 transition ${playfair.className}`}
        onClick={() => setIsEditingTitle(true)}
      >
        {editableTitle}
      </h1>
    )}
  </div>

  {/* Last Updated Status */}
  <p className="text-sm text-muted-foreground font-mono mt-2">
    {saveStatus === 'saving' && 'Saving...'}
    {saveStatus === 'saved' && (
      <>
        Updated just now
      </>
    )}
    {saveStatus === 'error' && 'Failed to save'}
  </p>
</div>

          
          {isClient ? (
            <PlateEditor
              initialValue={content}
              onChange={handleChange}
            />
          ) : (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading editor...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}