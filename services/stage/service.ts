import { StageRepository } from "./repository";

export class StageService {
  async getAll() {
    const repository = new StageRepository();
    return repository.findAll();
  }
}