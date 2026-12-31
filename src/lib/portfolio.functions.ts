import { createServerFn } from "@tanstack/react-start";
import type { GithubStats, SiteData } from "@/lib/site-types";

// The public landing page should remain available even if the database is
// temporarily unreachable or the deployment is missing Supabase settings.
// Admin operations still require a working database and authenticated session.
const fallbackSiteData: SiteData = {
  profile: {
    id: "offline-profile",
    name: "SK KAMREJ",
    descriptor: "Software Developer & AI/ML Researcher",
    headline: "Aspiring Software Developer & AI/ML Researcher",
    tagline: "Learning • Building • Experimenting • Growing",
    hero_intro:
      "I'm a BCA Honours with Research student interested in software development, artificial intelligence, machine learning and research.",
    bio: "I learn by building practical projects and exploring real-world problems.",
    college: "Panskura Banamali College (Autonomous)",
    university: "Vidyasagar University",
    email: "",
    github_url: "https://github.com/Sk-Kamrej",
    github_username: "Sk-Kamrej",
    linkedin_url: "https://www.linkedin.com/in/sk-kamrej-740031313/",
    philosophy: "I learn best by building.",
    research_interests: ["Artificial Intelligence", "Machine Learning", "Research"],
    photo_url: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  academicProfile: null,
  academicRecords: [],
  education: [],
  currentStatus: [],
  journey: [],
  experience: [],
  projects: [],
  research: [],
  skills: [],
  certifications: [],
  achievements: [],
  posts: [],
  socials: [],
  settings: {},
  resumeUrl: "/SK_Kamrej_Resume.pdf",
};

export const getSiteData = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteData> => {
    try {
      const { fetchSiteData } = await import("@/lib/portfolio.server");
      return await fetchSiteData();
    } catch (error) {
      console.error("[portfolio] Public data unavailable; serving safe fallback", error);
      return fallbackSiteData;
    }
  },
);

export const getGithubStats = createServerFn({ method: "GET" })
  .inputValidator((input: { username: string }) => ({
    username: String(input?.username ?? "").slice(0, 60),
  }))
  .handler(async ({ data }): Promise<GithubStats> => {
    const { fetchGithub } = await import("@/lib/portfolio.server");
    return fetchGithub(data.username);
  });

export const sendContactEmail = createServerFn({ method: "POST" })
  .inputValidator(
    (input: { name: string; email: string; subject: string; message: string }) => input,
  )
  .handler(async ({ data }) => {
    const { Resend } = await import("resend");

    const apiKey = process.env["RESEND_API_KEY"];

    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not configured.");
    }

    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from: "Portfolio <onboarding@resend.dev>",
      to: ["skkamrej786@gmail.com"],
      replyTo: data.email,
      subject: `Portfolio: ${data.subject}`,
      text: [
        "New message from your portfolio",
        "",
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Subject: ${data.subject}`,
        "",
        "Message:",
        data.message,
      ].join("\n"),
    });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true };
  });
