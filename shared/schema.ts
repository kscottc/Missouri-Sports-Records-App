import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Sport/Activity codes used by MSHSAA
export const SPORTS = [
  { id: 5, name: "Basketball", gender: "Boys", season: "Winter" },
  { id: 6, name: "Basketball", gender: "Girls", season: "Winter" },
  { id: 19, name: "Football (11-Man)", gender: "Boys", season: "Fall" },
  { id: 21, name: "Football (8-Man)", gender: "Boys", season: "Fall" },
  { id: 3, name: "Baseball", gender: "Boys", season: "Spring" },
  { id: 38, name: "Softball", gender: "Girls", season: "Fall" },
  { id: 68, name: "Softball", gender: "Girls", season: "Spring" },
  { id: 33, name: "Soccer", gender: "Boys", season: "Fall" },
  { id: 34, name: "Soccer", gender: "Girls", season: "Spring" },
  { id: 56, name: "Volleyball", gender: "Boys", season: "Spring" },
  { id: 57, name: "Volleyball", gender: "Girls", season: "Fall" },
  { id: 48, name: "Tennis", gender: "Boys", season: "Spring" },
  { id: 49, name: "Tennis", gender: "Girls", season: "Fall" },
  { id: 23, name: "Golf", gender: "Boys", season: "Fall" },
  { id: 24, name: "Golf", gender: "Girls", season: "Spring" },
  { id: 11, name: "Cross Country", gender: "Boys", season: "Fall" },
  { id: 12, name: "Cross Country", gender: "Girls", season: "Fall" },
  { id: 52, name: "Track and Field", gender: "Boys", season: "Spring" },
  { id: 53, name: "Track and Field", gender: "Girls", season: "Spring" },
  { id: 44, name: "Swimming and Diving", gender: "Boys", season: "Winter" },
  { id: 45, name: "Swimming and Diving", gender: "Girls", season: "Winter" },
  { id: 64, name: "Wrestling", gender: "Boys", season: "Winter" },
  { id: 79, name: "Wrestling", gender: "Girls", season: "Winter" },
  { id: 1, name: "Scholar Bowl", gender: "Coed", season: "Activities" },
  { id: 41, name: "Speech and Debate", gender: "Coed", season: "Activities" },
  { id: 29, name: "Music", gender: "Coed", season: "Activities" },
  { id: 89, name: "Theatre", gender: "Coed", season: "Activities" },
] as const;

export const LEVELS = ["Varsity", "Junior Varsity", "Junior High"] as const;

// Saved school lists - persisted configurations
export const schoolLists = pgTable("school_lists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  sportId: integer("sport_id").notNull(),
  level: text("level").notNull().default("Varsity"),
  schoolIds: jsonb("school_ids").$type<number[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Cached school information from MSHSAA searches
export const cachedSchools = pgTable("cached_schools", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city"),
  logoUrl: text("logo_url"),
  lastVerified: timestamp("last_verified").defaultNow().notNull(),
});

// Relations
export const schoolListsRelations = relations(schoolLists, ({ }) => ({}));
export const cachedSchoolsRelations = relations(cachedSchools, ({ }) => ({}));

// Zod schemas
export const insertSchoolListSchema = createInsertSchema(schoolLists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCachedSchoolSchema = createInsertSchema(cachedSchools).omit({
  lastVerified: true,
});

// Types
export type SchoolList = typeof schoolLists.$inferSelect;
export type InsertSchoolList = z.infer<typeof insertSchoolListSchema>;
export type CachedSchool = typeof cachedSchools.$inferSelect;
export type InsertCachedSchool = z.infer<typeof insertCachedSchoolSchema>;

// Game result from schedule parsing
export interface GameResult {
  opponentId: number;
  opponentName: string;
  isWin: boolean;
  pointsFor: number;
  pointsAgainst: number;
  date?: string;
}

// Conference record (games against teams in the same list)
export interface ConferenceRecord {
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
}

// Frontend-only types for standings data
export interface SchoolStanding {
  schoolId: number;
  schoolName: string;
  city?: string;
  logoUrl?: string;
  pointsFor: number;
  pointsAgainst: number;
  ppg: number;
  oppg: number;
  wins: number;
  losses: number;
  winPercentage: number;
  conferenceRecord?: ConferenceRecord;
}

export interface SchoolSearchResult {
  id: number;
  name: string;
  city?: string;
  logoUrl?: string;
}

// Remove unused user exports
