import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const groups = pgTable("groups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  groupId: integer("group_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").notNull(),
  team1Name: text("team1_name").notNull(),
  team2Name: text("team2_name").notNull(),
  team1Players: integer("team1_players").array().notNull(),
  team2Players: integer("team2_players").array().notNull(),
  currentInnings: integer("current_innings").notNull().default(1),
  isComplete: boolean("is_complete").notNull().default(false),
  result: text("result"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const innings = pgTable("innings", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  inningsNumber: integer("innings_number").notNull(),
  battingTeam: text("batting_team").notNull(),
  bowlingTeam: text("bowling_team").notNull(),
  totalRuns: integer("total_runs").notNull().default(0),
  totalWickets: integer("total_wickets").notNull().default(0),
  totalOvers: integer("total_overs").notNull().default(0),
  totalBalls: integer("total_balls").notNull().default(0),
  extras: integer("extras").notNull().default(0),
});

export const balls = pgTable("balls", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  inningsId: integer("innings_id").notNull(),
  overNumber: integer("over_number").notNull(),
  ballNumber: integer("ball_number").notNull(),
  bowlerId: integer("bowler_id").notNull(),
  batsmanId: integer("batsman_id").notNull(),
  runs: integer("runs").notNull().default(0),
  isWicket: boolean("is_wicket").notNull().default(false),
  wicketType: text("wicket_type"),
  fielderId: integer("fielder_id"),
  extraType: text("extra_type"), // 'wide', 'noball', 'bye', 'legbye'
  isExtra: boolean("is_extra").notNull().default(false),
});

export const playerStats = pgTable("player_stats", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  playerId: integer("player_id").notNull(),
  inningsId: integer("innings_id").notNull(),
  runs: integer("runs").notNull().default(0),
  ballsFaced: integer("balls_faced").notNull().default(0),
  fours: integer("fours").notNull().default(0),
  sixes: integer("sixes").notNull().default(0),
  isOut: boolean("is_out").notNull().default(false),
  wicketType: text("wicket_type"),
  // Bowling stats
  oversBowled: integer("overs_bowled").notNull().default(0),
  ballsBowled: integer("balls_bowled").notNull().default(0),
  runsConceded: integer("runs_conceded").notNull().default(0),
  wicketsTaken: integer("wickets_taken").notNull().default(0),
  maidens: integer("maidens").notNull().default(0),
});

export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  createdAt: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  createdAt: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
});

export const insertInningsSchema = createInsertSchema(innings).omit({
  id: true,
});

export const insertBallSchema = createInsertSchema(balls).omit({
  id: true,
});

export const insertPlayerStatsSchema = createInsertSchema(playerStats).omit({
  id: true,
});

export type InsertGroup = z.infer<typeof insertGroupSchema>;
export type Group = typeof groups.$inferSelect;

export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

export type InsertInnings = z.infer<typeof insertInningsSchema>;
export type Innings = typeof innings.$inferSelect;

export type InsertBall = z.infer<typeof insertBallSchema>;
export type Ball = typeof balls.$inferSelect;

export type InsertPlayerStats = z.infer<typeof insertPlayerStatsSchema>;
export type PlayerStats = typeof playerStats.$inferSelect;
