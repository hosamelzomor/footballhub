export abstract class BaseRepository<TCreate, TUpdate> {
  abstract findAll(): Promise<unknown>;
  abstract findById(id: string): Promise<unknown>;
  abstract create(data: TCreate): Promise<unknown>;
  abstract update(id: string, data: TUpdate): Promise<unknown>;
  abstract delete(id: string): Promise<unknown>;
}
