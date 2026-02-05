import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function ScrollArea({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <div className={cn("overflow-auto", className)}>
            {children}
        </div>
    )
}
