import {
  groups,
  matches,
  players,
  innings,
  balls,
  playerStats,
  type Group,
  type Match,
  type Player,
  type Innings,
  type Ball,
  type PlayerStats,
  type InsertGroup,
  type InsertMatch,
  type InsertPlayer,
  type InsertInnings,
  type InsertBall,
  type InsertPlayerStats,
} from "@shared/schema";

export interface IStorage {
  // Group operations
  createGroup(group: InsertGroup): Promise<Group>;
  getGroup(id: number): Promise<Group | undefined>;
  getAllGroups(): Promise<Group[]>;
  updateGroup(id: number, updates: Partial<Group>): Promise<Group>;

  // Player operations
  createPlayer(player: InsertPlayer): Promise<Player>;
  getPlayersByGroup(groupId: number): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  updatePlayer(id: number, updates: Partial<Player>): Promise<Player>;

  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getMatch(id: number): Promise<Match | undefined>;
  getAllMatches(): Promise<Match[]>;
  getMatchesByGroup(groupId: number): Promise<Match[]>;
  updateMatch(id: number, updates: Partial<Match>): Promise<Match>;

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
  private groups: Map<number, Group> = new Map();
  private matches: Map<number, Match> = new Map();
  private players: Map<number, Player> = new Map();
  private innings: Map<number, Innings> = new Map();
  private balls: Map<number, Ball> = new Map();
  private playerStats: Map<number, PlayerStats> = new Map();
  private currentGroupId = 1;
  private currentMatchId = 1;
  private currentPlayerId = 1;
  private currentInningsId = 1;
  private currentBallId = 1;
  private currentStatsId = 1;

  // Group operations
  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const group: Group = {
      ...insertGroup,
      id: this.currentGroupId++,
      description: insertGroup.description || null,
      createdAt: new Date(),
    };
    this.groups.set(group.id, group);
    return group;
  }

  async getGroup(id: number): Promise<Group | undefined> {
    return this.groups.get(id);
  }

  async getAllGroups(): Promise<Group[]> {
    return Array.from(this.groups.values());
  }

  async updateGroup(id: number, updates: Partial<Group>): Promise<Group> {
    const group = this.groups.get(id);
    if (!group) throw new Error("Group not found");
    
    const updatedGroup = { ...group, ...updates };
    this.groups.set(id, updatedGroup);
    return updatedGroup;
  }

  // Player operations
  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const player: Player = {
      ...insertPlayer,
      id: this.currentPlayerId++,
      createdAt: new Date(),
    };
    this.players.set(player.id, player);
    return player;
  }

  async getPlayersByGroup(groupId: number): Promise<Player[]> {
    return Array.from(this.players.values()).filter(p => p.groupId === groupId);
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async updatePlayer(id: number, updates: Partial<Player>): Promise<Player> {
    const player = this.players.get(id);
    if (!player) throw new Error("Player not found");
    
    const updatedPlayer = { ...player, ...updates };
    this.players.set(id, updatedPlayer);
    return updatedPlayer;
  }

  // Match operations
  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const match: Match = {
      ...insertMatch,
      id: this.currentMatchId++,
      currentInnings: insertMatch.currentInnings || 1,
      isComplete: insertMatch.isComplete || false,
      result: insertMatch.result || null,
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

  async getMatchesByGroup(groupId: number): Promise<Match[]> {
    return Array.from(this.matches.values()).filter(m => m.groupId === groupId);
  }

  async updateMatch(id: number, updates: Partial<Match>): Promise<Match> {
    const match = this.matches.get(id);
    if (!match) throw new Error("Match not found");
    
    const updatedMatch = { ...match, ...updates };
    this.matches.set(id, updatedMatch);
    return updatedMatch;
  }

  // Innings operations
  async createInnings(insertInnings: InsertInnings): Promise<Innings> {
    const innings: Innings = {
      ...insertInnings,
      id: this.currentInningsId++,
      totalRuns: insertInnings.totalRuns || 0,
      totalWickets: insertInnings.totalWickets || 0,
      totalOvers: insertInnings.totalOvers || 0,
      totalBalls: insertInnings.totalBalls || 0,
      extras: insertInnings.extras || 0,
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

  // Ball operations
  async createBall(insertBall: InsertBall): Promise<Ball> {
    const ball: Ball = {
      ...insertBall,
      id: this.currentBallId++,
      runs: insertBall.runs || 0,
      isWicket: insertBall.isWicket || false,
      wicketType: insertBall.wicketType || null,
      fielderId: insertBall.fielderId || null,
      extraType: insertBall.extraType || null,
      isExtra: insertBall.isExtra || false,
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

  // Player stats operations
  async createPlayerStats(insertStats: InsertPlayerStats): Promise<PlayerStats> {
    const stats: PlayerStats = {
      ...insertStats,
      id: this.currentStatsId++,
      runs: insertStats.runs || 0,
      ballsFaced: insertStats.ballsFaced || 0,
      fours: insertStats.fours || 0,
      sixes: insertStats.sixes || 0,
      isOut: insertStats.isOut || false,
      wicketType: insertStats.wicketType || null,
      oversBowled: insertStats.oversBowled || 0,
      ballsBowled: insertStats.ballsBowled || 0,
      runsConceded: insertStats.runsConceded || 0,
      wicketsTaken: insertStats.wicketsTaken || 0,
      maidens: insertStats.maidens || 0,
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
