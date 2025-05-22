import {
  matches,
  players,
  innings,
  balls,
  playerStats,
  type Match,
  type Player,
  type Innings,
  type Ball,
  type PlayerStats,
  type InsertMatch,
  type InsertPlayer,
  type InsertInnings,
  type InsertBall,
  type InsertPlayerStats,
} from "@shared/schema";

export interface IStorage {
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getMatch(id: number): Promise<Match | undefined>;
  getAllMatches(): Promise<Match[]>;
  updateMatch(id: number, updates: Partial<Match>): Promise<Match>;

  // Player operations
  createPlayer(player: InsertPlayer): Promise<Player>;
  getPlayersByMatch(matchId: number): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;

  // Innings operations
  createInnings(innings: InsertInnings): Promise<Innings>;
  getInnings(id: number): Promise<Innings | undefined>;
  getInningsByMatch(matchId: number): Promise<Innings[]>;
  updateInnings(id: number, updates: Partial<Innings>): Promise<Innings>;

  // Ball operations
  createBall(ball: InsertBall): Promise<Ball>;
  getBallsByInnings(inningsId: number): Promise<Ball[]>;
  getBallsByMatch(matchId: number): Promise<Ball[]>;

  // Player stats operations
  createPlayerStats(stats: InsertPlayerStats): Promise<PlayerStats>;
  getPlayerStats(playerId: number, inningsId: number): Promise<PlayerStats | undefined>;
  updatePlayerStats(id: number, updates: Partial<PlayerStats>): Promise<PlayerStats>;
  getPlayerStatsByMatch(matchId: number): Promise<PlayerStats[]>;
}

export class MemStorage implements IStorage {
  private matches: Map<number, Match> = new Map();
  private players: Map<number, Player> = new Map();
  private innings: Map<number, Innings> = new Map();
  private balls: Map<number, Ball> = new Map();
  private playerStats: Map<number, PlayerStats> = new Map();
  private currentMatchId = 1;
  private currentPlayerId = 1;
  private currentInningsId = 1;
  private currentBallId = 1;
  private currentStatsId = 1;

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const match: Match = {
      ...insertMatch,
      id: this.currentMatchId++,
      createdAt: new Date(),
    };
    this.matches.set(match.id, match);
    return match;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async getAllMatches(): Promise<Match[]> {
    return Array.from(this.matches.values());
  }

  async updateMatch(id: number, updates: Partial<Match>): Promise<Match> {
    const match = this.matches.get(id);
    if (!match) throw new Error("Match not found");
    
    const updatedMatch = { ...match, ...updates };
    this.matches.set(id, updatedMatch);
    return updatedMatch;
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const player: Player = {
      ...insertPlayer,
      id: this.currentPlayerId++,
    };
    this.players.set(player.id, player);
    return player;
  }

  async getPlayersByMatch(matchId: number): Promise<Player[]> {
    return Array.from(this.players.values()).filter(p => p.matchId === matchId);
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async createInnings(insertInnings: InsertInnings): Promise<Innings> {
    const innings: Innings = {
      ...insertInnings,
      id: this.currentInningsId++,
    };
    this.innings.set(innings.id, innings);
    return innings;
  }

  async getInnings(id: number): Promise<Innings | undefined> {
    return this.innings.get(id);
  }

  async getInningsByMatch(matchId: number): Promise<Innings[]> {
    return Array.from(this.innings.values()).filter(i => i.matchId === matchId);
  }

  async updateInnings(id: number, updates: Partial<Innings>): Promise<Innings> {
    const innings = this.innings.get(id);
    if (!innings) throw new Error("Innings not found");
    
    const updatedInnings = { ...innings, ...updates };
    this.innings.set(id, updatedInnings);
    return updatedInnings;
  }

  async createBall(insertBall: InsertBall): Promise<Ball> {
    const ball: Ball = {
      ...insertBall,
      id: this.currentBallId++,
    };
    this.balls.set(ball.id, ball);
    return ball;
  }

  async getBallsByInnings(inningsId: number): Promise<Ball[]> {
    return Array.from(this.balls.values()).filter(b => b.inningsId === inningsId);
  }

  async getBallsByMatch(matchId: number): Promise<Ball[]> {
    return Array.from(this.balls.values()).filter(b => b.matchId === matchId);
  }

  async createPlayerStats(insertStats: InsertPlayerStats): Promise<PlayerStats> {
    const stats: PlayerStats = {
      ...insertStats,
      id: this.currentStatsId++,
    };
    this.playerStats.set(stats.id, stats);
    return stats;
  }

  async getPlayerStats(playerId: number, inningsId: number): Promise<PlayerStats | undefined> {
    return Array.from(this.playerStats.values()).find(
      s => s.playerId === playerId && s.inningsId === inningsId
    );
  }

  async updatePlayerStats(id: number, updates: Partial<PlayerStats>): Promise<PlayerStats> {
    const stats = this.playerStats.get(id);
    if (!stats) throw new Error("Player stats not found");
    
    const updatedStats = { ...stats, ...updates };
    this.playerStats.set(id, updatedStats);
    return updatedStats;
  }

  async getPlayerStatsByMatch(matchId: number): Promise<PlayerStats[]> {
    return Array.from(this.playerStats.values()).filter(s => s.matchId === matchId);
  }
}

export const storage = new MemStorage();
