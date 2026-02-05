import { Sidebar } from "@/components/ui/Sidebar"; // We will create this
import { UserButton } from "@clerk/nextjs";
import { RedirectToSignIn, SignedIn, SignedOut } from "@clerk/nextjs";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen w-full bg-zinc-50 dark:bg-zinc-900">
            <SignedOut>
                <RedirectToSignIn />
            </SignedOut>
            <SignedIn>
                <Sidebar className="w-64 hidden md:block border-r border-zinc-200 dark:border-zinc-800" />
                <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            CoverLetterGen
                        </h1>
                        <UserButton />
                    </header>
                    <div className="flex-1 overflow-auto p-6">
                        {children}
                    </div>
                </main>
            </SignedIn>
        </div>
    );
}
