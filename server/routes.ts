import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertMatchSchema,
  insertPlayerSchema,
  insertInningsSchema,
  insertBallSchema,
  insertPlayerStatsSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Match routes
  app.post("/api/matches", async (req, res) => {
    try {
      const validatedData = insertMatchSchema.parse(req.body);
      const match = await storage.createMatch(validatedData);
      res.json(match);
    } catch (error) {
      res.status(400).json({ error: "Invalid match data" });
    }
  });

  app.get("/api/matches", async (req, res) => {
    try {
      const matches = await storage.getAllMatches();
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.get("/api/matches/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const match = await storage.getMatch(id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch match" });
    }
  });

  app.patch("/api/matches/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const match = await storage.updateMatch(id, updates);
      res.json(match);
    } catch (error) {
      res.status(400).json({ error: "Failed to update match" });
    }
  });

  // Player routes
  app.post("/api/players", async (req, res) => {
    try {
      const validatedData = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(validatedData);
      res.json(player);
    } catch (error) {
      res.status(400).json({ error: "Invalid player data" });
    }
  });

  app.get("/api/matches/:matchId/players", async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      const players = await storage.getPlayersByMatch(matchId);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  // Innings routes
  app.post("/api/innings", async (req, res) => {
    try {
      const validatedData = insertInningsSchema.parse(req.body);
      const innings = await storage.createInnings(validatedData);
      res.json(innings);
    } catch (error) {
      res.status(400).json({ error: "Invalid innings data" });
    }
  });

  app.get("/api/matches/:matchId/innings", async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      const innings = await storage.getInningsByMatch(matchId);
      res.json(innings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch innings" });
    }
  });

  app.patch("/api/innings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const innings = await storage.updateInnings(id, updates);
      res.json(innings);
    } catch (error) {
      res.status(400).json({ error: "Failed to update innings" });
    }
  });

  // Ball routes
  app.post("/api/balls", async (req, res) => {
    try {
      const validatedData = insertBallSchema.parse(req.body);
      const ball = await storage.createBall(validatedData);
      res.json(ball);
    } catch (error) {
      res.status(400).json({ error: "Invalid ball data" });
    }
  });

  app.get("/api/innings/:inningsId/balls", async (req, res) => {
    try {
      const inningsId = parseInt(req.params.inningsId);
      const balls = await storage.getBallsByInnings(inningsId);
      res.json(balls);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch balls" });
    }
  });

  app.get("/api/matches/:matchId/balls", async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      const balls = await storage.getBallsByMatch(matchId);
      res.json(balls);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch balls" });
    }
  });

  // Player stats routes
  app.post("/api/player-stats", async (req, res) => {
    try {
      const validatedData = insertPlayerStatsSchema.parse(req.body);
      const stats = await storage.createPlayerStats(validatedData);
      res.json(stats);
    } catch (error) {
      res.status(400).json({ error: "Invalid player stats data" });
    }
  });

  app.get("/api/matches/:matchId/player-stats", async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      const stats = await storage.getPlayerStatsByMatch(matchId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch player stats" });
    }
  });

  app.patch("/api/player-stats/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const stats = await storage.updatePlayerStats(id, updates);
      res.json(stats);
    } catch (error) {
      res.status(400).json({ error: "Failed to update player stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
