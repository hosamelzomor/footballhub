import { GroupRepository } from "./repository";

export class GroupService {
  async getAll() {
    const repository = new GroupRepository();
    return repository.findAll();
  }
}