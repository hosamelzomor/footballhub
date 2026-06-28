export class GroupEngine {
  createGroupNames() {
    return Array.from({ length: 12 }, (_, i) => ({
      code: String.fromCharCode(65 + i),
      name: `Group ${String.fromCharCode(65 + i)}`,
      sortOrder: i + 1,
    }));
  }
}
