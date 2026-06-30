import { KnockoutService } from "@/services/knockout/service";
import { StandingService } from "@/services/standing/service";
import prisma from "@/lib/prisma";

export class TournamentService {
  private knockout = new KnockoutService();
  private standings = new StandingService();

  async playGroupStage() {
    const stage = await prisma.stage.findFirst({
      where: {
        type: "GROUP",
      },
    });

    if (!stage) {
      throw new Error("Group stage not found.");
    }

    await this.standings.generate(stage.id, stage.seasonId);

    return {
      success: true,
    };
  }

  async playRoundOf32() {
    return this.knockout.generateRoundOf32();
  }
}
