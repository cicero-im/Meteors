import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import RegisterClient from './register-client'

export default async function RegisterPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return <RegisterClient />
}