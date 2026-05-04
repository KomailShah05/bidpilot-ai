import { syedProfile } from "@/lib/profile";
import type {
  AnalysisResult,
  MandatoryInstruction,
  ProjectExample,
  ProposalOutput,
  ScreeningAnswer,
  ToneMode
} from "@/lib/types";

const bannedOpenings = ["I am excited to apply", "I believe I am a perfect fit", "Dear Hiring Manager"];

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function chooseOpening(job: AnalysisResult, tone: ToneMode) {
  if (tone === "short") {
    return "I’ve built very similar product workflows before.";
  }

  if (job.projectTypes.includes("mobile app")) {
    return "This maps closely to mobile work I’ve shipped before, especially React Native apps with real product workflows.";
  }

  if (job.projectTypes.includes("saas dashboard")) {
    return "I’ve built this kind of dashboard/portal work before, where clean UI structure and reliable API integration matter.";
  }

  if (job.projectTypes.includes("marketplace") || job.projectTypes.includes("logistics")) {
    return "This is close to marketplace and logistics work I’ve handled before, including mobile/web flows and backend coordination.";
  }

  if (job.projectTypes.includes("fintech")) {
    return "This lines up well with SaaS and billing work I’ve done, where accuracy and clean workflows matter more than flashy UI.";
  }

  if (job.projectTypes.includes("marketing automation") || job.projectTypes.includes("ai automation")) {
    return "This is close to the kind of AI-assisted product work I like: fast shipping, API integrations, and knowing where the AI-generated code needs senior review.";
  }

  if (job.detectedStack.length > 0) {
    return `This looks like a good match for my recent ${job.detectedStack.slice(0, 3).join(", ")} work.`;
  }

  return "I’ve built similar web and mobile product features before, from MVPs to production dashboards.";
}

function projectLine(project: ProjectExample) {
  const link = project.links[0];
  return `- ${project.name}: ${project.proofLine} ${link}`;
}

function buildApproach(job: AnalysisResult, tone: ToneMode) {
  const stack = job.detectedStack.slice(0, 3).join(", ");

  if (tone === "technical") {
    return `For your project, I’d first map the core workflow boundaries, auth/RLS rules, API rate limits, and webhook failure paths, then ship changes in small testable pieces so ${stack || "the stack"} stays maintainable as the product grows.`;
  }

  if (tone === "casual") {
    return "I’d keep the first version lean: confirm the main flow, build the important screens cleanly, then polish performance and edge cases once the direction is clear.";
  }

  if (tone === "short") {
    return "I’d keep the first version lean, modular, and easy to extend instead of overengineering it early.";
  }

  if (job.projectTypes.includes("marketing automation") || job.projectTypes.includes("api integrations")) {
    return "For your project, I’d focus first on the workflow boundaries, API failure cases, auth/RLS, and rate limits. I’d ship fast, but I’d separate normal tech debt from things that can break production later.";
  }

  return "For your project, I’d focus first on the core flow, API/data structure, and a clean UI foundation. I’d keep the first version lean and modular rather than overengineering it early.";
}

function buildQuestions(job: AnalysisResult) {
  const questions = new Set<string>();

  if (job.projectTypes.includes("mobile app") || job.detectedStack.includes("React Native")) {
    questions.add("Do you already have designs and APIs ready, or should I help shape the first MVP scope?");
    questions.add("Do you need iOS and Android delivery in the first version?");
  }

  if (job.projectTypes.includes("real-time app") || job.detectedStack.includes("Real-time")) {
    questions.add("Are chat/notifications/location updates required in real time for v1?");
  }

  if (job.projectTypes.includes("saas dashboard") || job.detectedStack.includes("Vue.js")) {
    questions.add("Are the API contracts already defined, or should the dashboard start with mocked data?");
  }

  if (job.projectTypes.includes("fintech") || job.detectedStack.includes("Payments")) {
    questions.add("Which billing/payment provider is already in place?");
  }

  if (job.projectTypes.includes("marketplace") || job.projectTypes.includes("logistics")) {
    questions.add("Which user roles and admin workflows are needed in the first release?");
  }

  if (job.detectedStack.includes("n8n") || job.projectTypes.includes("api integrations")) {
    questions.add("Which workflows are most painful right now: webhooks, API auth, retries, or AI orchestration?");
  }

  if (job.detectedStack.includes("Supabase")) {
    questions.add("Do you already have Supabase RLS policies in place, or should that be part of the architecture review?");
  }

  if (job.detectedStack.includes("Marketing APIs")) {
    questions.add("Which integration is highest priority first: Meta Ads, Shopify, Klaviyo, or Notion?");
  }

  if (job.detectedStack.includes("AI APIs") || job.projectTypes.includes("ai automation")) {
    questions.add("Are model prompts/workflows already defined, or should I help tighten the orchestration and evals?");
  }

  questions.add("What would make the first milestone successful for you?");

  return Array.from(questions).slice(0, 3);
}

function answerScreeningQuestion(question: string): string {
  const normalizedQuestion = question.toLowerCase();

  if (normalizedQuestion.includes("ai coding") || normalizedQuestion.includes("cursor") || normalizedQuestion.includes("claude")) {
    return "I use AI coding tools daily — mainly Cursor, Claude Code/Codex-style agents, ChatGPT, and GitHub Copilot depending on the task. My workflow is usually: use AI to explore the codebase and draft the first implementation, then I review the architecture, data flow, auth/RLS, edge cases, and TypeScript errors myself before shipping. I treat AI as a speed multiplier, not a replacement for engineering judgment.";
  }

  if (normalizedQuestion.includes("architectural") || normalizedQuestion.includes("architecture") || normalizedQuestion.includes("scale")) {
    return "One common example is finding issues that do not show up as obvious code bugs: weak auth boundaries, missing RLS policies, unindexed queries that are fine with small data but fail at scale, or API integrations without retry/rate-limit handling. In SaaS/dashboard work, I usually review data ownership, access rules, background jobs, and failure paths early because those are the places AI-generated code often looks correct but breaks later.";
  }

  if (normalizedQuestion.includes("n8n")) {
    return "I’m comfortable with automation logic, webhooks, API integrations, and AI orchestration. If the project is specifically n8n-heavy, I can pick it up quickly because the underlying work is the same: auth, payload mapping, retries, error handling, rate limits, and clean workflow structure. I’ve worked across similar API/workflow-heavy systems and can debug the TypeScript/backend side when the no-code layer is not enough.";
  }

  if (normalizedQuestion.includes("supabase") || normalizedQuestion.includes("rls")) {
    return "I treat Supabase as a real backend, not just a quick database. The important parts for me are schema design, RLS policies, auth/session boundaries, indexes, and making sure client-side access cannot leak data across tenants or users.";
  }

  if (normalizedQuestion.includes("shopify") || normalizedQuestion.includes("klaviyo") || normalizedQuestion.includes("meta") || normalizedQuestion.includes("notion")) {
    return "I’m comfortable working with third-party APIs and webhook-based integrations. My focus is usually on clean auth/token handling, rate limits, retries, payload validation, and making the workflow observable enough to debug when an external API changes or fails.";
  }

  return "I’d handle this by first understanding the current workflow, identifying the highest-risk parts, then shipping the smallest useful improvement while keeping the architecture clean enough to extend.";
}

function buildScreeningAnswers(job: AnalysisResult): ScreeningAnswer[] {
  return job.screeningQuestions.map((question) => ({
    question,
    answer: answerScreeningQuestion(question)
  }));
}

function mandatoryPhraseBlock(instructions: MandatoryInstruction[], includeMandatoryPhrase: boolean) {
  if (!includeMandatoryPhrase || instructions.length === 0) return "";

  const instruction = instructions[0];
  return `${instruction.phrase}\n\n`;
}

function localProposal(
  job: AnalysisResult,
  tone: ToneMode,
  includeMandatoryPhrase: boolean
): Omit<ProposalOutput, "qualityScore" | "evaluationNotes"> {
  const selectedProjects = (job.recommendedProjects.length > 0 ? job.recommendedProjects : []).slice(0, tone === "short" ? 2 : 3);
  const opening = chooseOpening(job, tone);
  const approach = buildApproach(job, tone);
  const questions = buildQuestions(job);
  const mandatory = mandatoryPhraseBlock(job.mandatoryInstructions, includeMandatoryPhrase);
  const screeningAnswers = buildScreeningAnswers(job);

  const proofBlock =
    selectedProjects.length > 0
      ? `Relevant examples:\n${selectedProjects.map(projectLine).join("\n")}\n\n`
      : "";

  const questionBlock = `A few things I’d clarify before starting:\n${questions.map((question) => `- ${question}`).join("\n")}`;

  const proposal = `Hi,\n\n${mandatory}${opening}\n\n${proofBlock}${approach}\n\n${questionBlock}\n\nThanks,\nSyed`;
  const manualReviewWarnings = [
    ...job.mandatoryInstructions.map(
      (instruction) =>
        `Manual check required: client instruction detected (${instruction.instruction}). Only include "${instruction.phrase}" after you personally review the job.`
    ),
    ...job.redFlags
  ];

  return {
    proposal,
    screeningAnswers,
    selectedProjects,
    manualReviewWarnings,
    wordCount: countWords(proposal),
    generatedBy: "local-rules",
    createdAt: new Date().toISOString()
  };
}

function evaluateProposal(proposal: string, job: AnalysisResult, selectedProjects: ProjectExample[]) {
  const notes: string[] = [];
  let score = 0;

  const lowerProposal = proposal.toLowerCase();
  const mentionsStack = job.detectedStack.some((stack) => lowerProposal.includes(stack.toLowerCase()));
  const mentionsProblem =
    job.projectTypes.some((projectType) => lowerProposal.includes(projectType.toLowerCase())) ||
    job.detectedStack.some((stack) => lowerProposal.includes(stack.toLowerCase()));

  if (mentionsProblem && mentionsStack) {
    score += 3;
    notes.push("Strong relevance: proposal mentions the client’s stack/problem area.");
  } else if (mentionsProblem || mentionsStack) {
    score += 2;
    notes.push("Good relevance: proposal connects to the job, but can be more specific.");
  } else {
    notes.push("Weak relevance: add more detail from the job post.");
  }

  if (selectedProjects.length >= 1) {
    score += selectedProjects.length >= 2 ? 2 : 1;
    notes.push("Proof included through relevant project examples.");
  } else {
    notes.push("No portfolio proof selected; add one relevant example before submitting.");
  }

  if (!bannedOpenings.some((phrase) => proposal.includes(phrase)) && proposal.split("\n\n").every((paragraph) => paragraph.length < 650)) {
    score += 2;
    notes.push("Tone is direct and avoids obvious AI openings.");
  } else {
    notes.push("Tone needs review: remove generic AI phrasing or long paragraphs.");
  }

  const words = countWords(proposal);
  if (words <= 280 && words >= 90) {
    score += 2;
    notes.push(`Skimmable length: ${words} words.`);
  } else if (words < 90) {
    score += 1;
    notes.push(`Very short at ${words} words; confirm it still has enough proof.`);
  } else {
    notes.push(`Too long at ${words} words; shorten before submitting.`);
  }

  if ((proposal.match(/\?/g) ?? []).length >= 2) {
    score += 1;
    notes.push("Includes specific client questions.");
  } else {
    notes.push("Add 2–3 sharper questions.");
  }

  if (job.screeningQuestions.length > 0) {
    notes.push(`Generated ${job.screeningQuestions.length} screening-question answer(s) separately.`);
  }

  return {
    qualityScore: Math.min(10, score),
    evaluationNotes: notes
  };
}

function buildOpenAIPrompt(job: AnalysisResult, tone: ToneMode, includeMandatoryPhrase: boolean) {
  const mandatoryInstructionText =
    job.mandatoryInstructions.length > 0
      ? `Detected client phrase checks: ${job.mandatoryInstructions
          .map((instruction) => `"${instruction.phrase}" from "${instruction.instruction}"`)
          .join(", ")}. ${
          includeMandatoryPhrase
            ? "The human user confirmed they reviewed the job and wants the required phrase included exactly once near the top."
            : "Do not include the required phrase automatically; add a warning note outside the proposal."
        }`
      : "No required phrase checks detected.";

  return [
    {
      role: "system",
      content:
        "You write short, natural Upwork proposals in Syed Komail Abbas's voice. Avoid generic AI phrases. Be specific, concise, practical, and proof-led."
    },
    {
      role: "user",
      content: JSON.stringify(
        {
          profile: syedProfile,
          tone,
          rules: [
            "180-280 words unless tone is short",
            "Do not start with 'I am excited to apply'",
            "Mention only the most relevant 2-3 portfolio examples",
            "Use short paragraphs and 2-3 smart questions",
            "Do not claim anything not supported by the profile or portfolio"
          ],
          mandatoryInstructionText,
          bidStyleNotes: job.bidStyleNotes,
          job: {
            title: job.title,
            description: job.description,
            clientHistory: job.clientHistory,
            screeningQuestions: job.screeningQuestions,
            budget: job.budget,
            detectedStack: job.detectedStack,
            projectTypes: job.projectTypes,
            recommendedProjects: job.recommendedProjects
          }
        },
        null,
        2
      )
    }
  ];
}

async function generateWithOpenAI(job: AnalysisResult, tone: ToneMode, includeMandatoryPhrase: boolean) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.65,
      messages: buildOpenAIPrompt(job, tone, includeMandatoryPhrase)
    })
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const proposal = data.choices?.[0]?.message?.content?.trim();
  if (!proposal) return null;

  return proposal;
}

export async function generateProposal({
  job,
  tone = "balanced",
  includeMandatoryPhrase = false
}: {
  job: AnalysisResult;
  tone?: ToneMode;
  includeMandatoryPhrase?: boolean;
}): Promise<ProposalOutput> {
  const selectedProjects = job.recommendedProjects.slice(0, tone === "short" ? 2 : 3);
  const screeningAnswers = buildScreeningAnswers(job);
  const openAIProposal = await generateWithOpenAI(job, tone, includeMandatoryPhrase);

  if (openAIProposal) {
    const evaluation = evaluateProposal(openAIProposal, job, selectedProjects);

    return {
      proposal: openAIProposal,
      screeningAnswers,
      selectedProjects,
      qualityScore: evaluation.qualityScore,
      evaluationNotes: evaluation.evaluationNotes,
      manualReviewWarnings: [
        ...job.mandatoryInstructions.map(
          (instruction) =>
            `Manual check required: client instruction detected (${instruction.instruction}). Confirm before submission.`
        ),
        ...job.redFlags
      ],
      wordCount: countWords(openAIProposal),
      generatedBy: "openai",
      createdAt: new Date().toISOString()
    };
  }

  const draft = localProposal(job, tone, includeMandatoryPhrase);
  const evaluation = evaluateProposal(draft.proposal, job, draft.selectedProjects);

  return {
    ...draft,
    qualityScore: evaluation.qualityScore,
    evaluationNotes: evaluation.evaluationNotes
  };
}
