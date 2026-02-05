import Link from "next/link";
import { Button } from "@/components/ui/button"; // We will create this
import { ScrollArea } from "@/components/ui/scroll-area"; // We will create this
import { PlusCircle, FileText } from "lucide-react";

export function Sidebar({ className }: { className?: string }) {
    // TODO: Fetch previous letters from DB
    const history = [
        { id: 1, title: 'Software Engineer @ Google', date: '2 mins ago' },
        { id: 2, title: 'Product Manager @ Meta', date: '1 day ago' },
    ];

    return (
        <aside className={`flex flex-col h-full bg-white dark:bg-zinc-900 ${className}`}>
            <div className="p-6">
                <Link href="/dashboard">
                    <Button className="w-full justify-start gap-2" variant="default">
                        <PlusCircle size={18} />
                        New Letter
                    </Button>
                </Link>
            </div>
            <div className="px-6 pb-2">
                <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">History</h3>
            </div>
            <div className="flex-1 px-4 overflow-y-auto">
                <div className="space-y-1">
                    {history.map((item) => (
                        <button
                            key={item.id}
                            className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors flex items-center gap-2"
                        >
                            <FileText size={16} className="text-indigo-500" />
                            <span className="truncate">{item.title}</span>
                        </button>
                    ))}
                </div>
            </div>
        </aside>
    );
}
