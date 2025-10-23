"use client";

import { Meteors } from "@/components/ui/meteors";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Playfair_Display } from "next/font/google";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import toast from "react-hot-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const playfair = Playfair_Display({
    subsets: ["latin"],
    weight: "900",
    variable: "--font-playfair",
});

export default function LoginClient() {
    const router = useRouter();
    const supabase = createClient();
    const [step, setStep] = useState<'email' | 'password'>('email');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const validateEmail = (value: string) => {
        const trimmed = value.trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    };

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateEmail(email)) {
            toast.error('Please enter a valid email address.');
            setError('Please enter a valid email address.');
            return;
        }

        toast.success('Email looks good!');
        setError(null);
        setStep('password');
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!password.trim()) {
            toast.error('Password is required.');
            return;
        }

        setIsLoading(true);

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password: password,
            });

            if (error) {
                console.error('Login error:', error);
                toast.error(error.message || 'Invalid email or password');
                setIsLoading(false);
                return;
            }

            if (data.user) {
                toast.success('Signed in successfully!');
                router.push('/dashboard');
                router.refresh();
            }
        } catch (err: any) {
            console.error('Unexpected error:', err);
            toast.error('An unexpected error occurred');
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setStep('email');
        setEmail('');
        setPassword('');
        setError(null);
    };

    return (
        <div className="w-full flex flex-col items-center justify-center">
            <div className="absolute z-2 overflow-hidden h-[100vh] w-full">
                <Meteors number={20} />
            </div>
            <div className="sticky top-5 z-50">
                <Navbar />
            </div>
            <div className="relative z-99 items-center flex justify-center flex w-[80vw] mt-[10vh]">
                
                <div className="w-full flex flex-col items-center justify-center md:px-20">
                    <div className="w-[90vw] md:w-[30vw] max-w-md space-y-8">
                        <div className="text-center">
                            <h1 className={`text-6xl font-bold ${playfair.className} mb-2`}>
                                Login
                            </h1>
                        </div>

                        {step === 'email' ? (
                            <div className="text-left">
                            <form onSubmit={handleEmailSubmit} className="space-y-6 animate-in fade-in-0 duration-500">
                                <div className="space-y-2">
                                    <label htmlFor="email" className="text-sm font-medium font-mono ml-6">
                                        Email
                                    </label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            if (error) {
                                                setError(null);
                                            }
                                        }}
                                        className="text-sm font-mono rounded-full mt-4 p-6"
                                        autoFocus
                                    />
                                    {error && (
                                        <p className="text-sm font-mono text-yellow-500 mt-2">
                                            {error}
                                        </p>
                                    )}
                                </div>
                                <InteractiveHoverButton
                                    type="submit"
                                    className="h-12 text-sm font-mono rounded-full"
                                    disabled={!email.trim()}
                                >
                                    Continue
                                </InteractiveHoverButton>
                            </form>
                            
                            <p className="text-sm font-mono text-muted-foreground mt-4 text-center">
                                Not signed up? <Link href="/register" className="text-primary underline underline-offset-4 transition-all duration-200 font-mono">click here</Link>
                            </p>
                            </div>
                        ) : (
                            <div className="text-left">
                            <form onSubmit={handlePasswordSubmit} className="space-y-6 animate-in fade-in-0 duration-500">
                                <div className="space-y-2">
                                    <label htmlFor="email-display" className="text-sm font-medium text-muted-foreground font-mono ml-6">
                                        Email
                                    </label>
                                    <div className="text-sm font-medium font-mono pt-4 pl-6">
                                        {email}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="text-sm text-muted-foreground underline underline-offset-4 transition-all duration-200 font-mono ml-6"
                                    >
                                        change email
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="password" className="text-sm font-medium font-mono ml-6">
                                        Password
                                    </label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="text-sm font-mono rounded-full mt-4 p-6"
                                        autoFocus
                                    />
                                </div>
                                <InteractiveHoverButton
                                    type="submit"
                                    className="h-12 text-sm font-mono rounded-full"
                                    disabled={!password.trim() || isLoading}
                                >
                                    {isLoading ? 'Signing in...' : 'Sign in'}
                                </InteractiveHoverButton>
                            </form>
                            <p className="text-sm font-mono text-muted-foreground mt-4 text-center">
                                Not signed up? <Link href="/register" className="text-primary underline underline-offset-4 transition-all duration-200 font-mono">click here</Link>
                            </p>
                            </div>                            
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
