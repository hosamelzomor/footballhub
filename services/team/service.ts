import { TeamRepository } from "./repository";

export class TeamService {
  private repository = new TeamRepository();

  async getAll() {
    return this.repository.findAll();
  }

  async getById(id: string) {
    return this.repository.findById(id);
  }

  async create(data: {
    name: string;
    slug: string;
    shortName?: string;
    country?: string;
  }) {
    return this.repository.create(data);
  }

  async update(
    id: string,
    data: {
      name: string;
      slug: string;
      shortName?: string;
      country?: string;
    }
  ) {
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    return this.repository.delete(id);
  }
}
