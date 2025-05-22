import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertGroupSchema,
  insertMatchSchema,
  insertPlayerSchema,
  insertInningsSchema,
  insertBallSchema,
  insertPlayerStatsSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Group routes
  app.post("/api/groups", async (req, res) => {
    try {
      const validatedData = insertGroupSchema.parse(req.body);
      const group = await storage.createGroup(validatedData);
      res.json(group);
    } catch (error) {
      res.status(400).json({ error: "Invalid group data" });
    }
  });

  app.get("/api/groups", async (req, res) => {
    try {
      const groups = await storage.getAllGroups();
      res.json(groups);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch groups" });
    }
  });

  app.get("/api/groups/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const group = await storage.getGroup(id);
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }
      res.json(group);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch group" });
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

  app.get("/api/groups/:groupId/players", async (req, res) => {
    try {
      const groupId = parseInt(req.params.groupId);
      const players = await storage.getPlayersByGroup(groupId);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  app.patch("/api/players/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const player = await storage.updatePlayer(id, updates);
      res.json(player);
    } catch (error) {
      res.status(400).json({ error: "Failed to update player" });
    }
  });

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

  app.get("/api/groups/:groupId/matches", async (req, res) => {
    try {
      const groupId = parseInt(req.params.groupId);
      const matches = await storage.getMatchesByGroup(groupId);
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
