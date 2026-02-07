"use client";

import { useState } from "react";
import { generateLetter } from "@/app/actions/generate";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles } from "lucide-react";
import ReactMarkdown from 'react-markdown'; // We might need to install this or handle markdown simply

export default function DashboardPage() {
    const [resume, setResume] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [generatedContent, setGeneratedContent] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleGenerate() {
        if (!resume || !jobDescription) return;
        setIsLoading(true);
        setError("");
        setGeneratedContent("");

        try {
            console.log("Calling generateLetter...");
            const result = await generateLetter({ resume, jobDescription });
            console.log("Result:", result);

            if (result.success) {
                setGeneratedContent(result.data!);
            } else {
                setError(result.error || "Unknown error occurred");
                if (result.data) {
                    setGeneratedContent(result.data);
                }
            }
        } catch (e: any) {
            console.error("Error:", e);
            setError(e instanceof Error ? e.message : "An error occurred");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex h-full gap-6">
            {/* Left: Input */}
            <div className="w-1/2 flex flex-col gap-4">
                <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex-1 flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Input Details</h2>

                    <div className="flex-1 flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Your Resume</label>
                        <Textarea
                            placeholder="Paste your resume content here..."
                            className="flex-1 resize-none"
                            value={resume}
                            onChange={(e) => setResume(e.target.value)}
                        />
                    </div>

                    <div className="flex-1 flex flex-col gap-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Job Description</label>
                        <Textarea
                            placeholder="Paste the job description here..."
                            className="flex-1 resize-none"
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                        />
                    </div>

                    <Button
                        onClick={handleGenerate}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-indigo-500/20"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Magic...</>
                        ) : (
                            <><Sparkles className="mr-2 h-4 w-4" /> Generate Cover Letter</>
                        )}
                    </Button>
                </div>
            </div>

            {/* Right: Output */}
            <div className="w-1/2 flex flex-col">
                <div className="p-8 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 h-full overflow-y-auto prose dark:prose-invert max-w-none">
                    {error && !generatedContent ? (
                        <div className="h-full flex flex-col items-center justify-center text-red-500 text-center px-4">
                            <p className="font-semibold text-xl mb-2">Error</p>
                            <p className="text-slate-600 dark:text-slate-400">{error}</p>
                        </div>
                    ) : generatedContent ? (
                        <div className="animate-in fade-in duration-700">
                            {error && (
                                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 rounded-lg mb-6 text-sm border border-amber-200 dark:border-amber-800/50">
                                    <strong>Note:</strong> {error}
                                </div>
                            )}
                            <div className="whitespace-pre-wrap">
                                <ReactMarkdown>{generatedContent}</ReactMarkdown>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <Sparkles className="h-12 w-12 mb-4 opacity-20" />
                            <p>Your AI-generated cover letter will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
