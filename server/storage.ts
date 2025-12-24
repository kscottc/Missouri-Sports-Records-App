import { 
  schoolLists, 
  cachedSchools,
  type SchoolList, 
  type InsertSchoolList,
  type CachedSchool,
  type InsertCachedSchool
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // School Lists
  getAllLists(): Promise<SchoolList[]>;
  getList(id: string): Promise<SchoolList | undefined>;
  createList(list: InsertSchoolList): Promise<SchoolList>;
  updateList(id: string, list: Partial<InsertSchoolList>): Promise<SchoolList | undefined>;
  deleteList(id: string): Promise<boolean>;
  
  // Cached Schools
  getCachedSchool(id: number): Promise<CachedSchool | undefined>;
  getCachedSchools(ids: number[]): Promise<CachedSchool[]>;
  upsertCachedSchool(school: InsertCachedSchool): Promise<CachedSchool>;
}

export class DatabaseStorage implements IStorage {
  // School Lists
  async getAllLists(): Promise<SchoolList[]> {
    return db.select().from(schoolLists).orderBy(schoolLists.updatedAt);
  }

  async getList(id: string): Promise<SchoolList | undefined> {
    const [list] = await db.select().from(schoolLists).where(eq(schoolLists.id, id));
    return list || undefined;
  }

  async createList(list: InsertSchoolList): Promise<SchoolList> {
    const [newList] = await db
      .insert(schoolLists)
      .values(list)
      .returning();
    return newList;
  }

  async updateList(id: string, list: Partial<InsertSchoolList>): Promise<SchoolList | undefined> {
    const [updated] = await db
      .update(schoolLists)
      .set({ ...list, updatedAt: new Date() })
      .where(eq(schoolLists.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteList(id: string): Promise<boolean> {
    const result = await db
      .delete(schoolLists)
      .where(eq(schoolLists.id, id))
      .returning();
    return result.length > 0;
  }

  // Cached Schools
  async getCachedSchool(id: number): Promise<CachedSchool | undefined> {
    const [school] = await db.select().from(cachedSchools).where(eq(cachedSchools.id, id));
    return school || undefined;
  }

  async getCachedSchools(ids: number[]): Promise<CachedSchool[]> {
    if (ids.length === 0) return [];
    const schools = await db.select().from(cachedSchools);
    return schools.filter(s => ids.includes(s.id));
  }

  async upsertCachedSchool(school: InsertCachedSchool): Promise<CachedSchool> {
    const [result] = await db
      .insert(cachedSchools)
      .values(school)
      .onConflictDoUpdate({
        target: cachedSchools.id,
        set: {
          name: school.name,
          city: school.city,
          logoUrl: school.logoUrl,
          lastVerified: new Date(),
        },
      })
      .returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
