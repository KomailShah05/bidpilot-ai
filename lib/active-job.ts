import type { JobInput } from "@/lib/types";

export const activeJobUrl = "https://www.upwork.com/jobs/~022050129192193876947";

export const activeJob: JobInput = {
  title: "AI-powered marketing tools developer",
  budget: "5–15 hours/week, ongoing",
  clientCountry: "United States",
  clientName: "",
  jobUrl: activeJobUrl,
  source: "upwork-link",
  description:
    "We build AI-powered marketing and content tools — ad generation pipelines, automated copywriting workflows, and API integrations with Meta Ads, Notion, Shopify, and Klaviyo. Our stack: Next.js App Router on Vercel, Supabase auth + DB, n8n for workflow automation, and AI model APIs like Claude, GPT, and Gemini. We built everything using AI coding tools and need someone who works the same way. Maintain Next.js apps, build/debug n8n workflows, work with APIs, and spot architectural issues AI tools miss around security, database design, and performance. 5–15 hours/week to start. Ongoing.",
  clientHistory:
    "Payment method verified. $20K+ spent. 80% hire rate. 4.9 rating. Reviews mention clear requirements and fast payment.",
  screeningQuestions:
    "What AI coding tools do you use daily and how do they fit into your workflow?\nDescribe a time you found an architectural problem in a codebase that wasn't obvious from the code itself.\nHave you worked with n8n? If not, what automation platforms have you used?",
  bidStyleNotes:
    "Keep proposals short and direct. Lead with shipped SaaS/product proof, then mention architecture/security judgment."
};

export function resolveJobInput(input: JobInput): JobInput {
  const isActiveLink = input.jobUrl?.trim() === activeJobUrl;
  const missingCoreDetails = !input.title?.trim() || !input.description?.trim();

  if (!isActiveLink || !missingCoreDetails) {
    return {
      ...input,
      jobUrl: input.jobUrl?.trim()
    };
  }

  return {
    ...activeJob,
    ...input,
    title: input.title?.trim() || activeJob.title,
    description: input.description?.trim() || activeJob.description,
    budget: input.budget?.trim() || activeJob.budget,
    clientCountry: input.clientCountry?.trim() || activeJob.clientCountry,
    clientHistory: input.clientHistory?.trim() || activeJob.clientHistory,
    screeningQuestions: input.screeningQuestions?.trim() || activeJob.screeningQuestions,
    bidStyleNotes: input.bidStyleNotes?.trim() || activeJob.bidStyleNotes,
    jobUrl: activeJobUrl,
    source: input.source?.trim() || activeJob.source
  };
}
