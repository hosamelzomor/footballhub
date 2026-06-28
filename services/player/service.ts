import { PlayerRepository } from "./repository";

export class PlayerService {
  private repository = new PlayerRepository();

  async getAll() {
    return this.repository.findAll();
  }

  async getById(id: string) {
    return this.repository.findById(id);
  }
}
