'use server';

import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { coverLetters } from "@/db/schema";
import OpenAI from "openai";

// Initialize OpenAI client with GitHub Models endpoint
const token = process.env.GITHUB_TOKEN;
const endpoint = "https://models.inference.ai.azure.com";
const modelName = "gpt-4o";

export async function generateLetter({ resume, jobDescription }: { resume: string, jobDescription: string }) {
    try {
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

        const client = new OpenAI({ baseURL: endpoint, apiKey: token });

        try {
            const response = await client.chat.completions.create({
                messages: [
                    { role: "system", content: "You are an expert career coach. Write a compelling, unique cover letter based on this resume and job description. Format it professionally." },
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
                // Still return the generated text even if DB save fails
                return { success: true, data: text };
            }

            return { success: true, data: text };

        } catch (aiError) {
            console.error("AI Generation Error:", aiError);
            const errorMessage = aiError instanceof Error ? aiError.message : 'Unknown AI error';
            return { success: false, error: `AI Error: ${errorMessage}` };
        }
    } catch (error) {
        console.error("General Error:", error);
        return { success: false, error: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` };
    }
}
