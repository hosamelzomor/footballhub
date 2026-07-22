import { z } from "zod";
import { cuidSchema, nonEmptyString } from "@/lib/validation";

// Create Simulation Schema
export const createSimulationSchema = z.object({
  userId: cuidSchema,
  tournamentId: cuidSchema,
  seasonId: cuidSchema,
  name: nonEmptyString.min(1).max(100).optional().default("New Simulation"),
});

// Update Simulation Schema
export const updateSimulationSchema = z.object({
  name: nonEmptyString.min(1).max(100).optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
});

// Add Match Override Schema
export const addMatchOverrideSchema = z.object({
  simulationId: cuidSchema,
  matchId: cuidSchema,
  homeScore: z.number().int().min(0).max(50),
  awayScore: z.number().int().min(0).max(50),
  userId: cuidSchema,
});

// Get Simulation Query Schema
export const getSimulationQuerySchema = z.object({
  id: cuidSchema,
});

// List Simulations Query Schema
export const listSimulationsQuerySchema = z.object({
  userId: cuidSchema,
});

// Delete Simulation Schema
export const deleteSimulationSchema = z.object({
  id: cuidSchema,
  userId: cuidSchema,
});

// Recalculate Simulation Schema
export const recalculateSimulationSchema = z.object({
  id: cuidSchema,
});