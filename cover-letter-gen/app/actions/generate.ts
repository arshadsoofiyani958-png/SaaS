'use server';

import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { coverLetters } from "@/db/schema";
import OpenAI from "openai";

// Initialize OpenAI client with GitHub Models endpoint
const endpoint = "https://models.inference.ai.azure.com";
const modelName = "gpt-4o-mini";

export async function generateLetter({ resume, jobDescription }: { resume: string, jobDescription: string }) {
    try {
        const token = process.env.GITHUB_TOKEN;
        const { userId } = await auth();
        if (!userId) {
            return { success: false, error: "Unauthorized - Please sign in" };
        }

        if (!token) {
            // Fallback for dev if no token provided yet, return mock
            const mockText = "Simulation: Please Add GITHUB_TOKEN to .env.local to see real AI output.\n\nDear Hiring Manager,\n\nI am excited to apply for this position. Based on my background and the job requirements, I believe I would be an excellent fit...\n\nBest regards";

            // Try to save to database even with mock data
            try {
                await db.insert(coverLetters).values({
                    userId,
                    resume,
                    description: jobDescription,
                    generatedLetter: mockText,
                });
            } catch (dbError) {
                console.error("Database error:", dbError);
                return { success: false, error: `Database error: ${dbError instanceof Error ? dbError.message : 'Unknown DB error'}` };
            }

            return { success: true, data: mockText };
        }

        const client = new OpenAI({
            baseURL: endpoint,
            apiKey: token,
        });

        try {
            const response = await client.chat.completions.create({
                messages: [
                    { role: "system", content: "You are an expert career coach. Write a compelling, unique cover letter based on this resume and job description. Format it professionally. Use Markdown." },
                    { role: "user", content: `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}` }
                ],
                model: modelName,
                temperature: 0.7,
            });

            const text = response.choices[0].message.content || "No content generated.";

            // Save to Database
            try {
                await db.insert(coverLetters).values({
                    userId,
                    resume,
                    description: jobDescription,
                    generatedLetter: text,
                });
            } catch (dbError) {
                console.error("Database save error:", dbError);
                return { success: true, data: text };
            }

            return { success: true, data: text };

        } catch (aiError: any) {
            console.error("AI Generation Error details:", aiError);

            const isAuthError = aiError.status === 401 ||
                aiError.message?.includes("401") ||
                aiError.message?.toLowerCase().includes("bad credentials");

            if (isAuthError) {
                console.warn("CRITICAL: GITHUB_TOKEN is invalid or expired. Falling back to Demo Mode.");

                const demoLetter = `[DEMO MODE - INVALID API KEY]\n\nDear Hiring Manager,\n\nI am writing to express my strong interest in the position described. Although this is a simulated response (due to an invalid API key), my background in the skills mentioned in my resume makes me a great fit for your requirements.\n\nI look forward to the possibility of discussing this further.\n\nBest regards,\n[Your Name]`;

                return {
                    success: false,
                    error: "Invalid GITHUB_TOKEN (401 Bad Credentials). Please update your token in .env.local. [Showing Demo Result Below]",
                    data: demoLetter
                };
            }

            const errorMessage = aiError instanceof Error ? aiError.message : 'Unknown AI error';
            return { success: false, error: `AI Error: ${errorMessage}` };
        }
    } catch (error) {
        console.error("General Error:", error);
        return { success: false, error: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` };
    }
}
