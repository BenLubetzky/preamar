// The "/login" route: the valley background, with the logo and the login panel inside it (shown once it's drawn).
// It only places things on the page; the form talks to Supabase itself

import Link from "next/link";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ValleyBackground } from "@/features/scene/components/ValleyBackground";

/** Shows the login page */
export default function LoginPage() {
    return (
        <div className="min-h-screen p-6 font-pixel text-xl text-ink">
            {/* Everything inside waits for the valley's first frame, so nothing shows before the background */}
            <ValleyBackground>
                {/* Same logo, size and spot as on the home screen */}
                <h1 className="text-4xl text-accent">preamar</h1>

                {/* fixed + grid place-items-center: puts the panel in the middle of the screen;
                    pb-[30vh] pushes that middle up, so the panel sits well above center */}
                <main className="fixed inset-0 grid place-items-center pb-[30vh]">
                    {/* No box behind it: white text straight on the valley, with a small dark shadow so it stays readable */}
                    <section className="w-[22rem] p-7 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.8)]">
                        <p className="mb-3 text-center text-base">
                            no account?{" "}
                            <Link href="/signup" className="underline hover:text-accent">
                                sign up
                            </Link>
                        </p>
                        <LoginForm />
                    </section>
                </main>
            </ValleyBackground>
        </div>
    );
}
