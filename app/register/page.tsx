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

export default function Register() {
    const router = useRouter();
    const supabase = createClient();
    const [step, setStep] = useState<'credentials' | 'confirm'>('credentials');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const validateEmail = (value: string) => {
        const trimmed = value.trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    };

    const handleCredentialsSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error('Name is required.');
            setError('Name is required.');
            return;
        }

        if (!validateEmail(email)) {
            toast.error('Please enter a valid email address.');
            setError('Please enter a valid email address.');
            return;
        }

        if (!password.trim()) {
            toast.error('Password is required.');
            setError('Password is required.');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters.');
            setError('Password must be at least 6 characters.');
            return;
        }

        toast.success('Looks good! Please confirm your password.');
        setError(null);
        setStep('confirm');
    };

    const handleConfirmSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!confirmPassword.trim()) {
            toast.error("Please re-enter your password.");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password: password,
                options: {
                    data: {
                        full_name: name.trim(),
                    }
                }
            });

            if (error) {
                console.error('Signup error:', error);
                toast.error(error.message || 'Failed to create account');
                setIsLoading(false);
                return;
            }

            if (data.user) {
                toast.success("Account created successfully!");
                
                // Check if email confirmation is required
                if (data.session) {
                    // User is automatically logged in
                    router.push('/dashboard');
                    router.refresh();
                } else {
                    // Email confirmation required
                    toast.success("Please check your email to confirm your account");
                    setTimeout(() => {
                        router.push('/login');
                    }, 2000);
                }
            }
        } catch (err: any) {
            console.error('Unexpected error:', err);
            toast.error(err.message || "Signup failed");
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setStep('credentials');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setError(null);
    };

    return (
        <div className="w-full flex flex-col items-center justify-center">
        <div className="w-full flex flex-col items-center justify-center">
                <Meteors number={20} />
            </div>
            <div className="sticky top-5 z-50">
                <Navbar />
            </div>
            <div className="relative z-99 items-center flex justify-center w-[80vw] mt-[10vh]">
                <div className="w-full flex flex-col items-center justify-center md:px-20">
                    <div className="w-[90vw] md:w-[30vw] max-w-md space-y-8">
                        <div className="text-center">
                            <h1 className={`text-6xl font-bold ${playfair.className} mb-2`}>
                                Register
                            </h1>
                        </div>

                        {step === 'credentials' ? (
                            <div className="text-left">
                                <form onSubmit={handleCredentialsSubmit} className="space-y-6 animate-in fade-in-0 duration-500">
                                    <div className="space-y-2">
                                        <label htmlFor="name" className="text-sm font-medium font-mono ml-6">
                                            Name
                                        </label>
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="Enter your name"
                                            value={name}
                                            onChange={(e) => {
                                                setName(e.target.value);
                                                if (error) setError(null);
                                            }}
                                            className="text-sm font-mono rounded-full mt-4 p-6"
                                            autoFocus
                                        />
                                        <label htmlFor="email" className="text-sm font-medium font-mono ml-6 block mt-4">
                                            Email
                                        </label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="Enter your email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (error) setError(null);
                                            }}
                                            className="text-sm font-mono rounded-full mt-4 p-6"
                                        />
                                        <label htmlFor="password" className="text-sm font-medium font-mono ml-6 mt-4 block">
                                            Password
                                        </label>
                                        <Input
                                            id="password"
                                            type="password"
                                            placeholder="Create a password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="text-sm font-mono rounded-full mt-4 p-6"
                                        />
                                        {error && (
                                            <p className="text-sm font-mono text-yellow-500 mt-2">{error}</p>
                                        )}
                                    </div>
                                    <InteractiveHoverButton
                                        type="submit"
                                        className="h-12 text-sm font-mono rounded-full"
                                        disabled={!email.trim() || !password.trim() || !name.trim()}
                                    >
                                        Continue
                                    </InteractiveHoverButton>
                                </form>

                                <p className="text-sm font-mono text-muted-foreground mt-4 text-center">
                                    Already have an account?{' '}
                                    <Link href="/login" className="text-primary underline underline-offset-4 transition-all duration-200 font-mono">
                                        Sign in
                                    </Link>
                                </p>
                            </div>
                        ) : (
                            <div className="text-left">
                            <form onSubmit={handleConfirmSubmit} className="space-y-6 animate-in fade-in-0 duration-500">
                                <div className="space-y-2">
                                    <label htmlFor="name-display" className="text-sm font-medium text-muted-foreground font-mono ml-6">
                                        Name
                                    </label>
                                    <div className="text-sm font-medium font-mono pt-4 pl-6 pb-2">{name}</div>
                                    <label htmlFor="email-display" className="text-sm font-medium text-muted-foreground font-mono ml-6">
                                        Email
                                    </label>
                                    <div className="text-sm font-medium font-mono pt-4 pl-6">{email}</div>
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="text-sm text-muted-foreground underline underline-offset-4 transition-all duration-200 font-mono ml-6"
                                    >
                                        change details
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="confirm-password" className="text-sm font-medium font-mono ml-6">
                                        Confirm password
                                    </label>
                                    <Input
                                        id="confirm-password"
                                        type="password"
                                        placeholder="Re-enter your password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="text-sm font-mono rounded-full mt-4 p-6"
                                        autoFocus
                                    />
                                </div>
                                <InteractiveHoverButton
                                    type="submit"
                                    className="h-12 text-sm font-mono rounded-full"
                                    disabled={!confirmPassword.trim() || isLoading}
                                >
                                    {isLoading ? 'Creating account...' : 'Create account'}
                                </InteractiveHoverButton>
                            </form>
                            <p className="text-sm font-mono text-muted-foreground mt-4 text-center">
                                    Already have an account?{' '}
                                    <Link href="/login" className="text-primary underline underline-offset-4 transition-all duration-200 font-mono">
                                        Sign in
                                    </Link>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}