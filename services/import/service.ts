import { ImportOptions, ImportResult } from "./types";

export class ImportService {
  async run(options: ImportOptions): Promise<ImportResult> {
    return {
      success: true,
      imported: 0,
      skipped: 0,
      errors: [],
    };
  }
}
