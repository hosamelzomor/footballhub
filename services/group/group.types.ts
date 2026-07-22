/**
 * Types for the Group module
 * Defines TypeScript interfaces for group operations
 */

import { Group, Stage } from "@prisma/client";

/**
 * Group with stage relation
 */
export interface GroupWithStage extends Group {
  stage?: Stage | null;
}

/**
 * Group creation data
 */
export interface GroupCreateData {
  stageId: string;
  name: string;
  code: string;
  sortOrder: number;
}