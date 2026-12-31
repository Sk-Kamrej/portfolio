import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { GithubStats, SiteData } from "@/lib/site-types";

const LINKEDIN_URL = "https://www.linkedin.com/in/sk-kamrej-740031313/";

function connectionDiagnostics(url: string | undefined, key: string | undefined) {
  let endpointHost: string | null = null;
  let endpointValid = false;

  if (url) {
    try {
      endpointHost = new URL(url).hostname;
      endpointValid = true;
    } catch {
      endpointHost = "invalid-url";
    }
  }

  return {
    environment: {
      SUPABASE_URL: url ? "set" : "missing",
      SUPABASE_PUBLISHABLE_KEY: key ? "set" : "missing",
    },
    endpointHost,
    endpointValid,
    publishableKeyFormat: !key ? "missing" : key.startsWith("sb_") ? "publishable" : "legacy",
  };
}

function logPortfolioDiagnostic(event: string, details: Record<string, unknown>) {
  console.error(`[portfolio-loader] ${JSON.stringify({ event, ...details })}`);
}

function diagnosticText(value: string | null | undefined): string | null {
  if (!value) return null;
  const limit = 1_200;
  return value.length > limit ? `${value.slice(0, limit)}…` : value;
}

function summarizeThrownError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: diagnosticText(error.message),
      stack: diagnosticText(error.stack),
    };
  }

  let message: string;
  try {
    message = typeof error === "string" ? error : JSON.stringify(error) ?? String(error);
  } catch {
    message = String(error);
  }

  return { name: typeof error, message: diagnosticText(message), stack: null };
}

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];

  if (!key || !url) {
    const missing = [
      ...(!url ? ["SUPABASE_URL"] : []),
      ...(!key ? ["SUPABASE_PUBLISHABLE_KEY"] : []),
    ];
    logPortfolioDiagnostic("configuration_missing", {
      connection: connectionDiagnostics(url, key),
      missingEnvironmentVariables: missing,
    });
    throw new Error("Portfolio data connection is not configured on the server.");
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchSiteData(): Promise<SiteData> {
  const db = publicClient();
  const pub = <T extends string>(table: T) =>
    db
      .from(table as never)
      .select("*")
      .eq("published", true)
      .order("sort_order");

  const connection = connectionDiagnostics(
    process.env["SUPABASE_URL"],
    process.env["SUPABASE_PUBLISHABLE_KEY"],
  );

  const [
    profile,
    academicProfile,
    academicRecords,
    education,
    currentStatus,
    journey,
    experience,
    projects,
    research,
    skills,
    certifications,
    achievements,
    posts,
    socials,
    settings,
    resume,
  ] = await Promise.all([
    db.from("profile").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("academic_profile").select("*").limit(1).maybeSingle(),
    pub("academic_records"),
    pub("education"),
    pub("current_status"),
    pub("journey"),
    pub("experience"),
    pub("projects"),
    pub("research"),
    pub("skills"),
    pub("certifications"),
    pub("achievements"),
    pub("blog_posts"),
    pub("social_links"),
    db.from("site_settings").select("*"),
    db.from("resumes").select("*").eq("is_active", true).limit(1).maybeSingle(),
  ]).catch((error: unknown) => {
    logPortfolioDiagnostic("query_batch_rejected", {
      connection,
      error: summarizeThrownError(error),
    });
    throw new Error("The portfolio data request failed. See server logs for diagnostics.");
  });

  const queryResults = [
    ["profile", profile],
    ["academic profile", academicProfile],
    ["academic records", academicRecords],
    ["education", education],
    ["current status", currentStatus],
    ["journey", journey],
    ["experience", experience],
    ["projects", projects],
    ["research", research],
    ["skills", skills],
    ["certifications", certifications],
    ["achievements", achievements],
    ["blog posts", posts],
    ["social links", socials],
    ["site settings", settings],
    ["resume", resume],
  ] as const;

  const failedQueries = queryResults.flatMap(([label, result]) => {
    if (!result.error) return [];
    return [
      {
        query: label,
        code: result.error.code,
        message: diagnosticText(result.error.message),
        details: diagnosticText(result.error.details),
        hint: diagnosticText(result.error.hint),
      },
    ];
  });

  if (failedQueries.length > 0) {
    logPortfolioDiagnostic("database_queries_failed", { connection, failedQueries });
    throw new Error("Portfolio data queries failed. See server logs for table and database diagnostics.");
  }

  if (!profile.data) {
    logPortfolioDiagnostic("profile_not_visible", {
      connection,
      query: "profile",
      outcome: "No profile row was returned; the row may be absent or hidden by database read permissions.",
    });
    throw new Error("No visible profile row was returned. See server logs for diagnostics.");
  }

  const settingsMap: Record<string, string> = {};
  for (const row of settings.data ?? []) {
    if (row.value != null) settingsMap[row.key] = row.value;
  }

  const resumeUrl = "/SK_Kamrej_Resume.pdf";

  const profileData = {
    ...profile.data,
    hero_intro:
      "I'm a 4th Year BCA Honours with Research student interested in software development, artificial intelligence, machine learning, and research. I learn by building practical projects, experimenting with technology, and exploring real-world problems.",
    linkedin_url: LINKEDIN_URL,
  };

  const socialsData = ((socials.data ?? []) as SiteData["socials"]).map((social) =>
    social.label.toLowerCase() === "linkedin"
      ? {
          ...social,
          url: LINKEDIN_URL,
        }
      : social,
  );

  return {
    profile: profileData,
    academicProfile: academicProfile.data ?? null,
    academicRecords: (academicRecords.data ?? []) as SiteData["academicRecords"],
    education: (education.data ?? []) as SiteData["education"],
    currentStatus: (currentStatus.data ?? []) as SiteData["currentStatus"],
    journey: (journey.data ?? []) as SiteData["journey"],
    experience: (experience.data ?? []) as SiteData["experience"],
    projects: (projects.data ?? []) as SiteData["projects"],
    research: (research.data ?? []) as SiteData["research"],
    skills: (skills.data ?? []) as SiteData["skills"],
    certifications: (certifications.data ?? []) as SiteData["certifications"],
    achievements: (achievements.data ?? []) as SiteData["achievements"],
    posts: (posts.data ?? []) as SiteData["posts"],
    socials: socialsData as SiteData["socials"],
    settings: settingsMap,
    resumeUrl,
  };
}

export async function signResume(path: string): Promise<string | null> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data, error } = await supabaseAdmin.storage
      .from("resumes")
      .createSignedUrl(path, 60 * 60);

    if (error) {
      console.error("Could not create resume URL:", error);
      return null;
    }

    return data?.signedUrl ?? null;
  } catch (error) {
    console.error("Resume signing failed:", error);
    return null;
  }
}

export async function fetchGithub(username: string): Promise<GithubStats> {
  if (!username) return null;
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio" };
  try {
    const [userRes, repoRes, eventRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`,
        { headers },
      ),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`,
        { headers },
      ),
    ]);
    if (!userRes.ok) return null;
    const user = (await userRes.json()) as Record<string, unknown>;
    const repos = repoRes.ok ? ((await repoRes.json()) as Record<string, unknown>[]) : [];
    const rawEvents = eventRes.ok ? ((await eventRes.json()) as Record<string, unknown>[]) : [];
    const events = rawEvents.slice(0, 10).map((e) => {
      const repoName = String((e["repo"] as Record<string, unknown> | undefined)?.["name"] ?? "");
      const payload = (e["payload"] ?? {}) as Record<string, unknown>;
      const type = String(e["type"] ?? "Event");
      let summary = type.replace(/Event$/, "");
      if (type === "PushEvent") {
        const commits = (payload["commits"] as unknown[] | undefined)?.length ?? 0;
        summary = `Pushed ${commits} commit${commits === 1 ? "" : "s"} to ${String(payload["ref"] ?? "").replace("refs/heads/", "")}`;
      } else if (type === "CreateEvent") {
        summary = `Created ${String(payload["ref_type"] ?? "repository")}`;
      } else if (type === "WatchEvent") {
        summary = "Starred repository";
      } else if (type === "ForkEvent") {
        summary = "Forked repository";
      } else if (type === "IssuesEvent" || type === "PullRequestEvent") {
        summary = `${String(payload["action"] ?? "updated")} ${type === "IssuesEvent" ? "an issue" : "a pull request"}`;
      } else if (type === "IssueCommentEvent") {
        summary = "Commented on an issue";
      } else if (type === "ReleaseEvent") {
        summary = "Published a release";
      }
      return {
        id: String(e["id"] ?? `${repoName}-${String(e["created_at"])}`),
        type,
        repo: repoName,
        repoUrl: `https://github.com/${repoName}`,
        summary,
        createdAt: String(e["created_at"] ?? ""),
      };
    });
    return {
      username,
      avatarUrl: (user["avatar_url"] as string | null) ?? null,
      name: (user["name"] as string | null) ?? null,
      bio: (user["bio"] as string | null) ?? null,
      publicRepos: Number(user["public_repos"] ?? 0),
      followers: Number(user["followers"] ?? 0),
      following: Number(user["following"] ?? 0),
      htmlUrl: (user["html_url"] as string) ?? `https://github.com/${username}`,
      repos: repos.map((r) => ({
        name: String(r["name"]),
        description: (r["description"] as string | null) ?? null,
        language: (r["language"] as string | null) ?? null,
        stars: Number(r["stargazers_count"] ?? 0),
        url: String(r["html_url"]),
        updatedAt: String(r["updated_at"]),
      })),
      events,
    };
  } catch {
    return null;
  }
}
