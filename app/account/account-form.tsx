'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { type User } from '@supabase/supabase-js'
import { Meteors } from '@/components/ui/meteors'
import { Navbar } from '@/components/Navbar'
import { Input } from '@/components/ui/input'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { Playfair_Display } from 'next/font/google'
import { signout } from '@/app/login/actions'
import toast from 'react-hot-toast'

const playfair = Playfair_Display({
    subsets: ['latin'],
    weight: '900',
    variable: '--font-playfair',
})

export default function AccountForm({ user }: { user: User | null }) {
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [fullname, setFullname] = useState<string | null>(null)
    const [username, setUsername] = useState<string | null>(null)

    const getProfile = useCallback(async () => {
        try {
            setLoading(true)

            const { data, error } = await supabase
                .from('profiles')
                .select('full_name, username, role')
                .eq('id', user?.id)
                .single()

            if (error) {
                throw error
            }

            if (data) {
                setFullname(data.full_name)
                setUsername(data.username)
            }
        } catch (error) {
            console.error('Error loading user data:', error)
            toast.error('Error loading profile')
        } finally {
            setLoading(false)
        }
    }, [user, supabase])

    useEffect(() => {
        getProfile()
    }, [getProfile])

    async function updateProfile() {
        try {
            setLoading(true)

            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: fullname,
                    username,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', user?.id)

            if (error) throw error
            toast.success('Profile updated!')
        } catch (error) {
            console.error('Error updating profile:', error)
            toast.error('Error updating profile')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full flex flex-col items-center justify-center mb-[20vh]">
            <div className="w-full flex flex-col items-center justify-center">
                <Meteors number={20} />
            </div>
            <div className="sticky top-5 z-50 w-full">
                <Navbar />
            </div>
            <div className="relative z-10 items-center flex justify-center w-[80vw] mt-[10vh]">
                <div className="w-full flex flex-col items-center justify-center md:px-20">
                    <div className="w-[90vw] md:w-[40vw] max-w-2xl space-y-8">
                        <div className="text-center">
                            <h1 className={`text-6xl font-bold ${playfair.className} mb-2`}>
                                Account
                            </h1>
                            <p className="text-sm font-mono text-muted-foreground">
                                View and update your account information
                            </p>
                        </div>

                        <div className="space-y-8 animate-in fade-in-0 duration-500">
                            <section className="space-y-2">
                                <h2 className="text-lg font-semibold font-mono ml-2">Account Info</h2>
                                <label htmlFor="email" className="text-sm font-medium font-mono ml-6">Email</label>
                                <Input
                                    id="email"
                                    type="text"
                                    value={user?.email || ''}
                                    disabled
                                    readOnly
                                    className="text-sm font-mono rounded-full mt-4 p-6"
                                />
                            </section>

                            <section className="space-y-6">
                                <h2 className="text-lg font-semibold font-mono ml-2">Profile Details</h2>
                                <div className="space-y-2">
                                    <label htmlFor="fullName" className="text-sm font-medium font-mono ml-6">Full Name</label>
                                    <Input
                                        id="fullName"
                                        type="text"
                                        value={fullname || ''}
                                        onChange={(e) => setFullname(e.target.value)}
                                        className="text-sm font-mono rounded-full mt-4 p-6"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="username" className="text-sm font-medium font-mono ml-6">Username</label>
                                    <Input
                                        id="username"
                                        type="text"
                                        value={username || ''}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="text-sm font-mono rounded-full mt-4 p-6"
                                    />
                                </div>
                            </section>

                            <section className="flex items-center gap-4">
                                <InteractiveHoverButton
                                    className="h-12 text-sm font-mono rounded-full"
                                    onClick={updateProfile}
                                    disabled={loading}
                                >
                                    {loading ? 'Loading ...' : 'Update'}
                                </InteractiveHoverButton>
                                <form action={signout}>
                                    <InteractiveHoverButton type="submit" className="h-12 text-sm font-mono rounded-full">
                                        Sign out
                                    </InteractiveHoverButton>
                                </form>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}