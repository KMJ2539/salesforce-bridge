import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const STATE_FILE = ".sfbridge-state.json";

export interface State {
  lastRevision: number;
  startedAt: string;
}

export function loadState(repoPath: string): State {
  const f = join(repoPath, STATE_FILE);
  if (!existsSync(f)) {
    return { lastRevision: 0, startedAt: new Date().toISOString() };
  }
  return JSON.parse(readFileSync(f, "utf8")) as State;
}

export function saveState(repoPath: string, s: State): void {
  writeFileSync(join(repoPath, STATE_FILE), JSON.stringify(s, null, 2));
}
