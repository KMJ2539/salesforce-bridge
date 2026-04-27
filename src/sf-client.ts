import jsforce, { Connection } from "jsforce";
import type { Config } from "./config.js";

export interface SourceMemberRow {
  Id: string;
  MemberType: string;
  MemberName: string;
  RevisionCounter: number;
  IsNameObsolete: boolean;
  ChangedBy: string;
  LastModifiedDate: string;
}

const SUPPORTED_TYPES = [
  "ApexClass",
  "ApexTrigger",
  "CustomObject",
  "CustomField",
  "Flow",
  "LightningComponentBundle",
  "AuraDefinitionBundle",
  "ValidationRule",
];

export async function connect(cfg: Config): Promise<Connection> {
  const conn = new Connection({ loginUrl: cfg.sf.loginUrl });
  await conn.login(cfg.sf.username, cfg.sf.password + cfg.sf.token);
  return conn;
}

export async function pollSourceMembers(
  conn: Connection,
  sinceRevision: number
): Promise<SourceMemberRow[]> {
  const types = SUPPORTED_TYPES.map((t) => `'${t}'`).join(",");
  const soql = `
    SELECT Id, MemberType, MemberName, RevisionCounter, IsNameObsolete,
           LastModifiedById, LastModifiedDate
    FROM SourceMember
    WHERE RevisionCounter > ${sinceRevision}
      AND MemberType IN (${types})
    ORDER BY RevisionCounter ASC
  `;
  const result = await conn.tooling.query<SourceMemberRow & { LastModifiedById: string }>(soql);

  const userIds = Array.from(
    new Set(result.records.map((r) => r.LastModifiedById).filter(Boolean))
  );
  const userMap = new Map<string, string>();
  if (userIds.length > 0) {
    const userQuery = `SELECT Id, Username FROM User WHERE Id IN ('${userIds.join("','")}')`;
    const users = await conn.query<{ Id: string; Username: string }>(userQuery);
    for (const u of users.records) userMap.set(u.Id, u.Username);
  }

  return result.records.map((r) => ({
    Id: r.Id,
    MemberType: r.MemberType,
    MemberName: r.MemberName,
    RevisionCounter: r.RevisionCounter,
    IsNameObsolete: r.IsNameObsolete,
    ChangedBy: userMap.get(r.LastModifiedById) ?? "unknown",
    LastModifiedDate: r.LastModifiedDate,
  }));
}
