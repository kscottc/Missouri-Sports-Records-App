import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSchoolListSchema } from "@shared/schema";
import { searchSchools, fetchMultipleSchoolStandings } from "./mshsaa";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // School search endpoint - proxies to MSHSAA
  app.get("/api/schools/search", async (req, res) => {
    try {
      const query = req.query.q as string || req.query["0"] as string || "";
      
      if (!query || query.length < 2) {
        return res.json([]);
      }
      
      const results = await searchSchools(query);
      
      // Cache the results
      for (const school of results) {
        if (school.id > 0) {
          await storage.upsertCachedSchool({
            id: school.id,
            name: school.name,
            city: school.city || null,
            logoUrl: school.logoUrl || null,
          });
        }
      }
      
      res.json(results);
    } catch (error) {
      console.error("School search error:", error);
      res.status(500).json({ error: "Failed to search schools" });
    }
  });
  
  // Get all lists
  app.get("/api/lists", async (req, res) => {
    try {
      const lists = await storage.getAllLists();
      res.json(lists);
    } catch (error) {
      console.error("Get lists error:", error);
      res.status(500).json({ error: "Failed to get lists" });
    }
  });
  
  // Get single list
  app.get("/api/lists/:id", async (req, res) => {
    try {
      const list = await storage.getList(req.params.id);
      if (!list) {
        return res.status(404).json({ error: "List not found" });
      }
      res.json(list);
    } catch (error) {
      console.error("Get list error:", error);
      res.status(500).json({ error: "Failed to get list" });
    }
  });
  
  // Create list
  app.post("/api/lists", async (req, res) => {
    try {
      const validatedData = insertSchoolListSchema.parse(req.body);
      const list = await storage.createList(validatedData);
      res.status(201).json(list);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      console.error("Create list error:", error);
      res.status(500).json({ error: "Failed to create list" });
    }
  });
  
  // Update list
  app.patch("/api/lists/:id", async (req, res) => {
    try {
      const partialSchema = insertSchoolListSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const list = await storage.updateList(req.params.id, validatedData);
      
      if (!list) {
        return res.status(404).json({ error: "List not found" });
      }
      
      res.json(list);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      console.error("Update list error:", error);
      res.status(500).json({ error: "Failed to update list" });
    }
  });
  
  // Delete list
  app.delete("/api/lists/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteList(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "List not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Delete list error:", error);
      res.status(500).json({ error: "Failed to delete list" });
    }
  });
  
  // Get standings for a list
  app.get("/api/lists/:id/standings", async (req, res) => {
    try {
      const list = await storage.getList(req.params.id);
      if (!list) {
        return res.status(404).json({ error: "List not found" });
      }
      
      const schoolIds = list.schoolIds as number[];
      if (schoolIds.length === 0) {
        return res.json([]);
      }
      
      const standings = await fetchMultipleSchoolStandings(
        schoolIds,
        list.sportId,
        list.level
      );
      
      res.json(standings);
    } catch (error) {
      console.error("Get standings error:", error);
      res.status(500).json({ error: "Failed to get standings" });
    }
  });

  return httpServer;
}
