import { GroupRepository } from "./repository";
import { GroupWithStage } from "./group.types";

export class GroupService {
  async getAll(): Promise<GroupWithStage[]> {
    const repository = new GroupRepository();
    return repository.findAll();
  }
}