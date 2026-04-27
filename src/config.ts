import "dotenv/config";

export interface Config {
  sf: {
    username: string;
    password: string;
    token: string;
    loginUrl: string;
  };
  mirror: {
    repoPath: string;
    remote: string | undefined;
  };
  pollIntervalSec: number;
  slackWebhookUrl: string | undefined;
  locale: "ko" | "en";
}

function require_(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}. Copy .env.example to .env and fill in.`);
  return v;
}

export function loadConfig(): Config {
  return {
    sf: {
      username: require_("SF_USERNAME"),
      password: require_("SF_PASSWORD"),
      token: require_("SF_TOKEN"),
      loginUrl: process.env.SF_LOGIN_URL ?? "https://test.salesforce.com",
    },
    mirror: {
      repoPath: process.env.MIRROR_REPO_PATH ?? "./mirror-workspace",
      remote: process.env.MIRROR_REMOTE || undefined,
    },
    pollIntervalSec: Number(process.env.POLL_INTERVAL_SEC ?? "30"),
    slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || undefined,
    locale: (process.env.LOCALE === "en" ? "en" : "ko"),
  };
}
