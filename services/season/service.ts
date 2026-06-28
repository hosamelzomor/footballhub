import { SeasonRepository } from "./repository";

export class SeasonService {
  async getAll() {
    const repository = new SeasonRepository();
    return repository.findAll();
  }
}