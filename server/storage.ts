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
import { db } from "./db";
import { eq, and } from "drizzle-orm";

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

export class DatabaseStorage implements IStorage {
  // Group operations
  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const [group] = await db
      .insert(groups)
      .values(insertGroup)
      .returning();
    return group;
  }

  async getGroup(id: number): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group || undefined;
  }

  async getAllGroups(): Promise<Group[]> {
    return await db.select().from(groups);
  }

  async updateGroup(id: number, updates: Partial<Group>): Promise<Group> {
    const [updatedGroup] = await db
      .update(groups)
      .set(updates)
      .where(eq(groups.id, id))
      .returning();
    return updatedGroup;
  }

  // Player operations
  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const [player] = await db
      .insert(players)
      .values(insertPlayer)
      .returning();
    return player;
  }

  async getPlayersByGroup(groupId: number): Promise<Player[]> {
    return await db.select().from(players).where(eq(players.groupId, groupId));
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player || undefined;
  }

  async updatePlayer(id: number, updates: Partial<Player>): Promise<Player> {
    const [updatedPlayer] = await db
      .update(players)
      .set(updates)
      .where(eq(players.id, id))
      .returning();
    return updatedPlayer;
  }

  // Match operations
  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const [match] = await db
      .insert(matches)
      .values(insertMatch)
      .returning();
    return match;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match || undefined;
  }

  async getAllMatches(): Promise<Match[]> {
    return await db.select().from(matches);
  }

  async getMatchesByGroup(groupId: number): Promise<Match[]> {
    return await db.select().from(matches).where(eq(matches.groupId, groupId));
  }

  async updateMatch(id: number, updates: Partial<Match>): Promise<Match> {
    const [updatedMatch] = await db
      .update(matches)
      .set(updates)
      .where(eq(matches.id, id))
      .returning();
    return updatedMatch;
  }

  // Innings operations
  async createInnings(insertInnings: InsertInnings): Promise<Innings> {
    const [inningsRecord] = await db
      .insert(innings)
      .values(insertInnings)
      .returning();
    return inningsRecord;
  }

  async getInnings(id: number): Promise<Innings | undefined> {
    const [inningsRecord] = await db.select().from(innings).where(eq(innings.id, id));
    return inningsRecord || undefined;
  }

  async getInningsByMatch(matchId: number): Promise<Innings[]> {
    return await db.select().from(innings).where(eq(innings.matchId, matchId));
  }

  async updateInnings(id: number, updates: Partial<Innings>): Promise<Innings> {
    const [updatedInnings] = await db
      .update(innings)
      .set(updates)
      .where(eq(innings.id, id))
      .returning();
    return updatedInnings;
  }

  // Ball operations
  async createBall(insertBall: InsertBall): Promise<Ball> {
    const [ball] = await db
      .insert(balls)
      .values(insertBall)
      .returning();
    return ball;
  }

  async getBallsByInnings(inningsId: number): Promise<Ball[]> {
    return await db.select().from(balls).where(eq(balls.inningsId, inningsId));
  }

  async getBallsByMatch(matchId: number): Promise<Ball[]> {
    return await db.select().from(balls).where(eq(balls.matchId, matchId));
  }

  // Player stats operations
  async createPlayerStats(insertStats: InsertPlayerStats): Promise<PlayerStats> {
    const [stats] = await db
      .insert(playerStats)
      .values(insertStats)
      .returning();
    return stats;
  }

  async getPlayerStats(playerId: number, inningsId: number): Promise<PlayerStats | undefined> {
    const [stats] = await db
      .select()
      .from(playerStats)
      .where(and(eq(playerStats.playerId, playerId), eq(playerStats.inningsId, inningsId)));
    return stats || undefined;
  }

  async updatePlayerStats(id: number, updates: Partial<PlayerStats>): Promise<PlayerStats> {
    const [updatedStats] = await db
      .update(playerStats)
      .set(updates)
      .where(eq(playerStats.id, id))
      .returning();
    return updatedStats;
  }

  async getPlayerStatsByMatch(matchId: number): Promise<PlayerStats[]> {
    return await db.select().from(playerStats).where(eq(playerStats.matchId, matchId));
  }
}

export const storage = new DatabaseStorage();
