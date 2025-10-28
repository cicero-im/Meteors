'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User } from '@supabase/supabase-js'
import { Meteors } from '@/components/ui/meteors'
import { Navbar } from '@/components/Navbar'
import { Input } from '@/components/ui/input'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { Playfair_Display } from 'next/font/google'
import { PlusIcon, FileTextIcon, TrashIcon, SettingsIcon } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { createClient } from '@/utils/supabase/client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";


const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: '900',
  variable: '--font-playfair',
})

interface Profile {
  id: string
  full_name: string | null
  username: string | null
  role: string
}

interface Page {
  id: string
  title: string
  slug: string
  is_published: boolean
  created_at: string
  updated_at: string
}

interface DashboardClientProps {
  user: User
  profile: Profile | null
  initialPages: Page[]
}

export default function DashboardClient({ user, profile, initialPages }: DashboardClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [pages, setPages] = useState<Page[]>(initialPages)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newPageTitle, setNewPageTitle] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
const [pageToDelete, setPageToDelete] = useState<Page | null>(null)


  const isAdmin = profile?.role === 'admin'
  const canCreatePage = isAdmin || pages.length === 0

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newPageTitle.trim()) {
      toast.error('Please enter a page title')
      return
    }

    setIsCreating(true)

    try {
      // First, verify user session
      const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !currentUser) {
        toast.error('Session expired. Please log in again.')
        router.push('/login')
        return
      }

      // Check if profile exists
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', currentUser.id)
        .single()

      if (profileError) {
        console.error('Profile error:', profileError)
        toast.error('Profile not found. Please try logging out and back in.')
        return
      }

      // Check page limit for non-admins
      if (profileData.role !== 'admin' && pages.length >= 1) {
        toast.error('You can only create one page. Delete your existing page first.')
        return
      }

      const slug = `${newPageTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
      
      const { data, error } = await supabase
        .from('pages')
        .insert({
          user_id: currentUser.id,
          title: newPageTitle.trim(),
          slug,
        })
        .select()
        .single()

      if (error) {
        console.error('Insert error:', error)
        
        if (error.code === '23503') {
          toast.error('Profile setup incomplete. Please refresh and try again.')
        } else if (error.message.includes('only create one page')) {
          toast.error('You can only create one page. Delete your existing page first.')
        } else if (error.code === '42501') {
          toast.error('Permission denied. Please check your account status.')
        } else {
          toast.error(`Error: ${error.message}`)
        }
        return
      }

      toast.success('Page created!')
      setPages([data, ...pages])
      setNewPageTitle('')
      setShowCreateModal(false)
      router.push(`/editor/${data.id}`)
      router.refresh()
    } catch (error: any) {
      console.error('Error creating page:', error)
      toast.error(error?.message || 'Failed to create page')
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeletePage = async (pageId: string) => {
  try {
    const { error } = await supabase.from('pages').delete().eq('id', pageId)
    if (error) throw error

    toast.success('Page deleted')
    setPages(pages.filter(p => p.id !== pageId))
    router.refresh()
  } catch (error) {
    console.error('Error deleting page:', error)
    toast.error('Failed to delete page')
  }
}


  return (
    <div className="w-full flex flex-col items-center justify-center min-h-screen">
      <div className="absolute z-0 overflow-hidden h-screen w-full pointer-events-none">
        <Meteors number={20} />
      </div>
      
      <div className="sticky top-5 z-50 w-full">
        <Navbar />
      </div>

      <div className="relative z-10 w-full max-w-6xl px-4 md:px-8 mt-[10vh] mb-[10vh]">
        {/* Header */}
        <div className="mb-12 text-center justify-center">
          <h1 className={`text-6xl font-bold ${playfair.className} mb-4`}>
            Dashboard
          </h1>
          <div className="flex items-center justify-center">
            <div className="font-mono text-sm text-muted-foreground">
              <p>Welcome back, <span className="text-primary font-semibold">{profile?.full_name || user.email}</span></p>
              <p className="mt-1">
                Role: <span className="text-primary font-semibold">{profile?.role}</span>
                {!isAdmin && (
                  <span className="ml-4">
                    Pages: <span className="text-primary font-semibold">{pages.length}/1</span>
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Create Page Button */}
        {canCreatePage && (
          <div className="mb-8 text-center">
            <InteractiveHoverButton
              onClick={() => setShowCreateModal(true)}
              className="h-12 text-sm font-mono rounded-full"
            >
              Create New Page <span className='text-muted-foreground'>[+]</span> 
            </InteractiveHoverButton>
          </div>
        )}

        {/* Create Page Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-background border rounded-2xl p-8 w-[90vw] max-w-md shadow-2xl">
              <h2 className={`text-3xl font-bold ${playfair.className} mb-6 ml-6`}>
                New Page
              </h2>
              <form onSubmit={handleCreatePage} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="pageTitle" className="text-sm font-medium font-mono ml-6">
                    Page Title
                  </label>
                  <Input
                    id="pageTitle"
                    type="text"
                    value={newPageTitle}
                    onChange={(e) => setNewPageTitle(e.target.value)}
                    placeholder="Enter page title..."
                    className="text-sm font-mono rounded-full p-6 my-4"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3">
                  <InteractiveHoverButton
                    type="submit"
                    disabled={isCreating}
                    className="h-12 text-sm font-mono rounded-full flex-1"
                  >
                    {(isCreating) ? 
                      ('Creating...')
                    : 
                      (<span>Create <span className='text-muted-foreground'>[+]</span></span>)
                    }
                  </InteractiveHoverButton>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowCreateModal(false)
                      setNewPageTitle('')
                    }}
                    className="h-12 text-sm font-mono rounded-full bg-muted cursor-pointer px-6"
                  >
                    Cancel <span className='text-muted-foreground'>[x]</span>
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Pages List */}
        <div className="space-y-4">
          {/* <h2 className="text-2xl font-bold font-mono mb-6 text-center">
            {isAdmin ? 'All Pages' : 'Your Pages'}
          </h2> */}

          {pages.length === 0 ? (
            <div className="text-center py-16 border border-dashed rounded-2xl">
              <FileTextIcon className="size-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground font-mono text-sm">
                No pages yet. Create your first page to get started.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
              {pages.map((page) => (
                <div
                  key={page.id}
                  className="bg-card border rounded-2xl p-6 hover:shadow-lg transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 cursor-pointer" onClick={() => router.push(`/editor/${page.id}`)}>
                      <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                        {page.title}
                      </h3>
                      <p className="text-xs font-mono text-muted-foreground">
                        ID: /{page.slug}
                      </p>
                      <p className="text-xs font-mono text-muted-foreground mt-1">
                        Updated: {new Date(page.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <InteractiveHoverButton
                        onClick={() => router.push(`/editor/${page.id}`)}
                        className="h-12 text-sm font-mono rounded-full"
                      >
                        Open <span className='text-muted-foreground'>[+]</span>
                      </InteractiveHoverButton>
                      <Button
                        onClick={() => {
                          setPageToDelete(page)
                          setShowDeleteModal(true)
                        }}
                        className="h-12 w-12 text-sm font-mono rounded-full border border-destructive bg-transparent text-destructive hover:bg-destructive hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                      >
  {/* <TrashIcon className="size-4" /> */}
  [x]
</Button>

                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Page Limit Warning */}
        {!isAdmin && pages.length >= 1 && (
          <div className="mt-8 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-6">
            <p className="text-sm font-mono text-yellow-800 dark:text-yellow-200">
              ⚠️ You've reached your page limit (1 page). Delete your existing page to create a new one.
            </p>
          </div>
        )}
      </div>

      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
  <DialogContent className='backdrop-blur-xl border rounded-2xl'>
    <DialogHeader>
      <DialogTitle>Delete Page</DialogTitle>
      <DialogDescription>
        Are you sure you want to delete{" "}
        <span className="font-semibold">{pageToDelete?.title}</span>? <br />
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>

    <DialogFooter className="flex justify-end gap-2">
      <Button
        variant="secondary"
        onClick={() => {
          setShowDeleteModal(false)
          setPageToDelete(null)
        }}
        className='h-12 text-sm font-mono rounded-full bg-muted cursor-pointer px-6'
        autoFocus
      >
        Cancel
      </Button>
      <Button
        variant="destructive"
        onClick={async () => {
          if (!pageToDelete) return
          await handleDeletePage(pageToDelete.id)
          setShowDeleteModal(false)
          setPageToDelete(null)
        }}
        className='h-12 text-sm font-mono rounded-full bg-destructive text-white hover:bg-destructive/90 transition-colors'
      >
        Delete
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

    </div>
  )
}