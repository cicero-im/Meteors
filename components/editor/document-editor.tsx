'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlateEditor } from '@/components/editor/plate-editor'
import type { Value } from 'platejs'
import { createClient } from '@/utils/supabase/client'
import { debounce } from 'lodash'
import toast from 'react-hot-toast'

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
    
  // Wait for client-side hydration
  useEffect(() => {
    setIsClient(true)
  }, [])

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
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              {saveStatus === 'saving' && 'Saving...'}
              {saveStatus === 'saved' && 'All changes saved'}
              {saveStatus === 'error' && 'Failed to save'}
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 text-sm border rounded-full hover:bg-muted"
          >
            Back to Dashboard
          </button>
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
  )
}