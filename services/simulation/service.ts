import { SimulationRepository } from "./repository";

export class SimulationService {
  private repository = new SimulationRepository();

  async start() {
    return this.repository.create();
  }
}
