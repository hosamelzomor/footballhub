import { CompetitionRepository } from "./repository";

export class CompetitionService {
  async getAll() {
    const repository = new CompetitionRepository();
    return repository.findAll();
  }

  async getById(id: string) {
    return null;
  }

  async create(data: unknown) {
    throw new Error("Not implemented");
  }

  async update(id: string, data: unknown) {
    throw new Error("Not implemented");
  }

  async delete(id: string) {
    throw new Error("Not implemented");
  }
}