import { TeamRepository } from "./repository";

export class TeamService {
  async getAll() {
    const repository = new TeamRepository();
    return repository.findAll();
  }
}