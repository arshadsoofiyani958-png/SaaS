import { pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const coverLetters = pgTable("cover_letters", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Clerk User ID
  description: text("job_description").notNull(),
  resume: text("resume_text").notNull(),
  generatedLetter: text("generated_letter").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
