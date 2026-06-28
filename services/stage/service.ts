import { StageRepository } from "./repository";

export class StageService {
  private repository = new StageRepository();

  async getAll() {
    return this.repository.findAll();
  }

  async getGroupStage() {
    return this.repository.findGroupStage();
  }
}
