import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import EditorClient from './editor-client'

export default async function EditorPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  // Fetch the page
  const { data: page, error: pageError } = await supabase
    .from('pages')
    .select('*')
    .eq('id', params.id)
    .single()

  if (pageError || !page) {
    redirect('/dashboard')
  }

  // Check if user owns this page
  if (page.user_id !== user.id) {
    // Check if admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      redirect('/dashboard')
    }
  }

  return <EditorClient page={page} />
}