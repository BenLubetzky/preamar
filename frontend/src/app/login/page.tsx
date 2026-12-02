// The "/login" route: shows the login form.
// It only places the form on the page; the form talks to Supabase itself

import Link from "next/link";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ValleyBackground } from "@/features/scene/components/ValleyBackground";

/** Shows the login page */
export default function LoginPage() {
    return (
        <main className="mx-auto max-w-sm p-8">
            <ValleyBackground />
            <h1 className="mb-4 text-2xl font-semibold">Log in</h1>
            <LoginForm />
            <p className="mt-4 text-sm">
                No account?{" "}
                <Link href="/signup" className="underline">
                    Sign up here
                </Link>
            </p>
        </main>
    );
}