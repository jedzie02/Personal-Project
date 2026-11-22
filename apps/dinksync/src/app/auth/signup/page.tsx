"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CircleDotDashed, Eye, EyeOff, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { ThemeToggle } from "@/components/ThemeToggle"
import { DinkSyncLogoMark, DinkSyncWordmark } from "@/components/DinkSyncLogo"

export default function RegisterPage() {
    const router = useRouter()
    const [fullName, setFullName] = useState("")
    const [phone, setPhone] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        if (password !== confirmPassword) {
            setError("Passwords do not match. Please ensure both fields are identical.")
            return
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters long.")
            return
        }
        const cleanedPhone = phone.replace(/\D/g, "")
        if (cleanedPhone.length !== 11) {
            setError("Phone number must be exactly 11 digits (e.g. 09171234567).")
            return
        }
        setLoading(true)
        const supabase = createClient()
        const redirectUrl = typeof window !== "undefined"
            ? `${window.location.origin}/auth/callback`
            : undefined

        const { data: authData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName, phone: cleanedPhone },
                emailRedirectTo: redirectUrl,
            },
        })
        if (signUpError) {
            setError(signUpError.message)
            setLoading(false)
            return
        }
        if (authData?.user?.id) {
            try {
                await supabase.from("profiles").upsert(
                    {
                        id: authData.user.id,
                        full_name: fullName.trim(),
                        email: email.trim(),
                        phone: cleanedPhone,
                        role: "customer",
                    },
                    { onConflict: "id" }
                )
            } catch {
                // Profile will also sync on first login/booking if RLS defers pre-confirmation upsert
            }
        }
        // Redirect to login with a success message in the query string
        router.push("/auth/login?registered=true")
    }

    return (
        <div className="relative min-h-screen flex flex-col items-center justify-center px-4 bg-background">
            {/* Home link & Theme Toggle */}
            <Link
                href="/"
                className="absolute top-5 left-6 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                aria-label="Back to Home"
            >
                ← Home
            </Link>
            <div className="absolute top-5 right-6">
                <ThemeToggle />
            </div>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 mb-8 group" aria-label="DinkSync Home">
                <DinkSyncLogoMark className="size-10 rounded-xl group-hover:scale-105 transition-transform" svgClassName="size-6" />
                <DinkSyncWordmark className="font-extrabold text-xl tracking-tight text-foreground" />
            </Link>
            <Card className="w-full max-w-sm shadow-lg border">
                <CardHeader className="text-center pb-4">
                    <CardTitle className="text-2xl font-bold tracking-tight">Create an Account</CardTitle>
                    <CardDescription className="text-muted-foreground">
                        Sign up to reserve courts, view match schedules, and manage bookings
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="flex flex-col gap-4">
                        {/* Full Name */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input
                                id="fullName"
                                type="text"
                                placeholder="Juan Dela Cruz"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                autoComplete="name"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                type="tel"
                                inputMode="numeric"
                                maxLength={11}
                                pattern="\d{11}"
                                placeholder="09171234567"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                                required
                                autoComplete="tel"
                            />
                        </div>
                        {/* Email */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />
                        </div>
                        {/* Password */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    tabIndex={-1}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                        </div>
                        {/* Confirm Password */}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <div className="relative">
                                <Input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    tabIndex={-1}
                                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                >
                                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                        </div>
                        {error && (
                            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-3 py-2">
                                {error}
                            </p>
                        )}
                        <Button type="submit" className="w-full mt-1" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                "Create Account"
                            )}
                        </Button>
                        <p className="text-center text-sm text-muted-foreground">
                            Already have an account?{" "}
                            <Link href="/auth/login" className="font-medium text-primary hover:underline underline-offset-4">
                                Sign in
                            </Link>
                        </p>
                    </form>
                </CardContent>
            </Card>
            <p className="mt-6 text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} DinkSync
            </p>
        </div>
    )
}
