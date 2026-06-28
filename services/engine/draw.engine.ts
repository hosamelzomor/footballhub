export class DrawEngine {
  generateGroups(teamIds: string[]) {
    const groups: string[][] = [];

    for (let i = 0; i < 12; i++) {
      groups.push([]);
    }

    teamIds.forEach((teamId, index) => {
      groups[index % 12].push(teamId);
    });

    return groups;
  }
}
