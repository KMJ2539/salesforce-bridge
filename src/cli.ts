#!/usr/bin/env node
import { loadConfig } from "./config.js";
import { connect, pollSourceMembers } from "./sf-client.js";
import { loadState, saveState } from "./state.js";
import { mkdirSync, existsSync } from "node:fs";
import simpleGit from "simple-git";

async function main() {
  const cfg = loadConfig();
  console.log(`[sfbridge] login as ${cfg.sf.username} → ${cfg.sf.loginUrl}`);

  if (!existsSync(cfg.mirror.repoPath)) {
    mkdirSync(cfg.mirror.repoPath, { recursive: true });
    const g = simpleGit(cfg.mirror.repoPath);
    await g.init();
    console.log(`[sfbridge] mirror repo initialized at ${cfg.mirror.repoPath}`);
  }

  const conn = await connect(cfg);
  console.log(`[sfbridge] connected. organization id = ${(conn as any).userInfo?.organizationId ?? "?"}`);

  const state = loadState(cfg.mirror.repoPath);
  console.log(`[sfbridge] last revision = ${state.lastRevision}`);

  // Hour 2~6 milestone: just log changes for now. Hour 6~14 will add retrieve + commit.
  while (true) {
    try {
      const rows = await pollSourceMembers(conn, state.lastRevision);
      if (rows.length > 0) {
        console.log(`[sfbridge] ${rows.length} change(s) detected:`);
        for (const r of rows) {
          console.log(`  - ${r.MemberType}/${r.MemberName} by ${r.ChangedBy} (rev ${r.RevisionCounter})`);
        }
        const maxRev = Math.max(...rows.map((r) => r.RevisionCounter));
        state.lastRevision = maxRev;
        saveState(cfg.mirror.repoPath, state);
      }
    } catch (e) {
      console.error(`[sfbridge] poll error:`, e instanceof Error ? e.message : e);
    }
    await new Promise((r) => setTimeout(r, cfg.pollIntervalSec * 1000));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
