import { portfolioExamples } from "@/lib/profile";
import type {
  AccountRoute,
  AnalysisResult,
  JobInput,
  MandatoryInstruction,
  ProjectExample,
  ScoreSignal
} from "@/lib/types";

const stackKeywordMap: Record<string, string[]> = {
  "React Native": ["react native", "expo", "ios", "android", "mobile app", "app store", "play store"],
  React: ["react.js", "reactjs", "react ", "frontend", "front-end"],
  "Next.js": ["next.js", "nextjs", "next js", "vercel"],
  "Vue.js": ["vue.js", "vuejs", "vue ", "nuxt"],
  TypeScript: ["typescript", "ts ", "tsx"],
  "Node.js": ["node.js", "nodejs", "node ", "express", "nestjs", "backend api"],
  Supabase: ["supabase", "rls", "row level security", "auth"],
  n8n: ["n8n", "workflow automation", "webhook", "webhooks"],
  "AI APIs": ["claude", "gpt", "gemini", "openai", "llm", "ai model", "ai models"],
  "Marketing APIs": ["meta marketing api", "meta ads", "facebook ads", "klaviyo", "shopify", "notion api"],
  AWS: ["aws", "s3", "lambda", "ec2", "cloudfront", "amplify"],
  Payments: ["stripe", "payment", "payments", "billing", "subscription", "escrow"],
  "Real-time": ["real-time", "realtime", "websocket", "socket.io", "chat", "live"],
  "Admin Portal": ["admin panel", "admin portal", "dashboard", "internal tool", "crm", "portal"]
};

const projectTypeMap: Record<string, string[]> = {
  "mobile app": ["mobile app", "ios", "android", "react native", "app store", "play store"],
  "saas dashboard": ["saas", "dashboard", "admin panel", "admin portal", "internal tool", "crm"],
  marketplace: ["marketplace", "buyer", "seller", "vendor", "ecommerce", "e-commerce"],
  logistics: ["logistics", "delivery", "booking", "fleet", "driver", "shipment"],
  fintech: ["fintech", "billing", "payment", "subscription", "invoice", "stripe", "escrow"],
  "real-time app": ["real-time", "realtime", "chat", "notification", "websocket", "live"],
  "ai automation": ["ai", "openai", "llm", "automation", "agent", "chatbot", "claude", "gemini"],
  "marketing automation": ["marketing", "ad generation", "ads", "meta ads", "klaviyo", "shopify", "copywriting"],
  "api integrations": ["api integration", "api integrations", "webhooks", "notion api", "shopify", "klaviyo", "meta marketing api"]
};

const strongStacks = [
  "React Native",
  "React",
  "Next.js",
  "Vue.js",
  "TypeScript",
  "Node.js",
  "Supabase",
  "n8n",
  "AI APIs",
  "Marketing APIs",
  "AWS"
];

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function includesAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword));
}

function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

function parseBudgetScore(budgetText: string | undefined, text: string) {
  const source = normalize(`${budgetText ?? ""} ${text}`);
  const hourlyMatch = source.match(/\$?\s*(\d{1,3})(?:\s*-\s*\$?\s*(\d{1,3}))?\s*\/?\s*(?:hr|hour)/);
  const fixedValues = Array.from(source.matchAll(/\$?\s*(\d{3,6})(?:[,.]\d{3})?/g)).map((match) =>
    Number(match[0].replace(/[^\d]/g, ""))
  );

  if (hourlyMatch) {
    const low = Number(hourlyMatch[1]);
    const high = hourlyMatch[2] ? Number(hourlyMatch[2]) : low;
    if (high >= 35) return { points: 1, detail: `Hourly budget looks healthy: $${low}-${high}/hr.` };
    if (high < 15) return { points: -2, detail: `Hourly budget looks low: $${low}-${high}/hr.` };
  }

  const highestFixed = fixedValues.length ? Math.max(...fixedValues) : 0;
  if (highestFixed >= 1500) return { points: 1, detail: `Fixed budget looks workable: about $${highestFixed}.` };
  if (highestFixed > 0 && highestFixed < 300) return { points: -2, detail: `Fixed budget looks low for serious engineering work: about $${highestFixed}.` };

  return { points: 0, detail: "Budget is unclear or not enough to score." };
}

function detectStack(text: string) {
  return Object.entries(stackKeywordMap)
    .filter(([, keywords]) => includesAny(text, keywords))
    .map(([stack]) => stack);
}

function detectProjectTypes(text: string) {
  return Object.entries(projectTypeMap)
    .filter(([, keywords]) => includesAny(text, keywords))
    .map(([projectType]) => projectType);
}

function detectMandatoryInstructions(text: string): MandatoryInstruction[] {
  const instructions: MandatoryInstruction[] = [];
  const normalizedText = text.replace(/[“”]/g, "\"").replace(/[‘’]/g, "'");
  const patterns: Array<{
    type: MandatoryInstruction["type"];
    regex: RegExp;
    confidence: number;
  }> = [
    {
      type: "human_check",
      regex: /if\s+(?:you(?:'re| are)|u r)\s+(?:a\s+)?human[,:\s-]+(?:type|write|include|start with)\s+["']?([a-z0-9_-]{2,40})["']?/i,
      confidence: 0.95
    },
    {
      type: "ai_disclosure",
      regex: /if\s+(?:you(?:'re| are)|u r)\s+(?:an?\s+)?ai[,:\s-]+(?:type|write|include|start with)\s+["']?([a-z0-9_-]{2,40})["']?/i,
      confidence: 0.95
    },
    {
      type: "custom_phrase",
      regex: /(?:start|begin)\s+(?:your\s+)?(?:proposal|application|cover letter)\s+(?:with|using)\s+["']([^"'\n]{2,60})["']/i,
      confidence: 0.9
    },
    {
      type: "custom_phrase",
      regex: /(?:include|mention|write|type)\s+(?:the\s+)?(?:word|phrase|code)\s+["']([^"'\n]{2,60})["']/i,
      confidence: 0.85
    }
  ];

  for (const pattern of patterns) {
    const match = normalizedText.match(pattern.regex);
    if (!match?.[1]) continue;

    const phrase = match[1].trim().replace(/[.,:;!?]+$/, "");
    if (!instructions.some((instruction) => instruction.phrase.toLowerCase() === phrase.toLowerCase())) {
      instructions.push({
        phrase,
        instruction: match[0],
        type: pattern.type,
        confidence: pattern.confidence
      });
    }
  }

  return instructions;
}

function detectRedFlags(text: string, budgetText?: string) {
  const redFlags: string[] = [];
  const budget = parseBudgetScore(budgetText, text);

  if (budget.points < 0) redFlags.push(budget.detail);
  if (text.length < 300) redFlags.push("Job description is short/vague; review before spending connects.");
  if (includesAny(text, ["unpaid test", "free test", "work for free", "no payment", "commission only"])) {
    redFlags.push("Possible unpaid or speculative work request.");
  }
  if (includesAny(text, ["simple job", "easy job", "quick task"]) && budget.points <= 0) {
    redFlags.push("Scope may be underestimated by the client.");
  }
  if (includesAny(text, ["scrape upwork", "auto apply", "mass apply", "bypass", "captcha"])) {
    redFlags.push("Potential platform-rule or automation-risk request.");
  }
  if (includesAny(text, ["no ai", "do not use ai", "ai-generated proposal"])) {
    redFlags.push("Client mentions AI restrictions; review wording manually.");
  }

  return redFlags;
}

function parseNumber(value: string) {
  const normalizedValue = value.toLowerCase().replace(/,/g, "");
  const multiplier = normalizedValue.includes("k") ? 1000 : normalizedValue.includes("m") ? 1000000 : 1;
  const number = Number(normalizedValue.replace(/[^\d.]/g, ""));
  return Number.isFinite(number) ? number * multiplier : 0;
}

function analyzeClientHistory(historyText: string | undefined) {
  const text = normalize(historyText ?? "");
  const signals: ScoreSignal[] = [];
  const insights: string[] = [];
  const redFlags: string[] = [];

  if (!text) {
    insights.push("No client history pasted yet; client quality is not scored.");
    return { signals, insights, redFlags };
  }

  if (includesAny(text, ["payment method verified", "payment verified"])) {
    signals.push({
      label: "Payment verified",
      points: 1,
      detail: "Client history says payment method is verified."
    });
    insights.push("Payment method appears verified.");
  } else if (includesAny(text, ["payment method not verified", "payment unverified", "unverified payment"])) {
    signals.push({
      label: "Payment unverified",
      points: -2,
      detail: "Client payment method appears unverified."
    });
    redFlags.push("Client payment method appears unverified.");
  }

  const spentMatch = text.match(/\$?\s*([\d,.]+)\s*([km])?\+?\s+(?:spent|total spent)/i);
  if (spentMatch) {
    const spent = parseNumber(`${spentMatch[1]}${spentMatch[2] ?? ""}`);
    if (spent >= 5000) {
      signals.push({
        label: "Strong client spend",
        points: 2,
        detail: `Client has meaningful Upwork spend: about $${Math.round(spent).toLocaleString()}.`
      });
      insights.push(`Client spend looks meaningful: about $${Math.round(spent).toLocaleString()}.`);
    } else if (spent > 0 && spent < 500) {
      signals.push({
        label: "Low client spend",
        points: -1,
        detail: `Client spend is still low: about $${Math.round(spent).toLocaleString()}.`
      });
      redFlags.push("Client has limited spend history.");
    }
  }

  const hireRateMatch = text.match(/(\d{1,3})\s*%\s+(?:hire rate|hiring rate|hire)/i);
  if (hireRateMatch) {
    const hireRate = Number(hireRateMatch[1]);
    if (hireRate >= 60) {
      signals.push({
        label: "Healthy hire rate",
        points: 1,
        detail: `Client hire rate looks healthy at ${hireRate}%.`
      });
      insights.push(`Hire rate looks healthy at ${hireRate}%.`);
    } else if (hireRate < 35) {
      signals.push({
        label: "Low hire rate",
        points: -2,
        detail: `Client hire rate is low at ${hireRate}%; bidding may waste connects.`
      });
      redFlags.push(`Client hire rate is low at ${hireRate}%.`);
    }
  }

  const ratingMatch = text.match(/(\d(?:\.\d)?)\s*(?:out of 5|stars?|rating)/i);
  if (ratingMatch) {
    const rating = Number(ratingMatch[1]);
    if (rating >= 4.7) {
      signals.push({
        label: "Good client rating",
        points: 1,
        detail: `Client rating appears strong at ${rating}/5.`
      });
      insights.push(`Client rating appears strong at ${rating}/5.`);
    } else if (rating > 0 && rating < 4.2) {
      signals.push({
        label: "Client rating concern",
        points: -1,
        detail: `Client rating may be weak at ${rating}/5.`
      });
      redFlags.push(`Client rating may be weak at ${rating}/5.`);
    }
  }

  if (includesAny(text, ["0 hires", "no hires", "0 jobs posted"])) {
    signals.push({
      label: "No hiring history",
      points: -1,
      detail: "Client appears to have little or no hiring history."
    });
    redFlags.push("Client appears to have little or no hiring history.");
  }

  if (includesAny(text, ["great client", "clear requirements", "fast payment", "would work again", "excellent client"])) {
    signals.push({
      label: "Positive freelancer reviews",
      points: 1,
      detail: "Client reviews include positive signals."
    });
    insights.push("Client reviews include positive freelancer feedback.");
  }

  if (includesAny(text, ["scope creep", "poor communication", "late payment", "unresponsive", "difficult client"])) {
    signals.push({
      label: "Negative client reviews",
      points: -2,
      detail: "Client reviews mention communication/payment/scope concerns."
    });
    redFlags.push("Client reviews mention communication/payment/scope concerns.");
  }

  return { signals, insights, redFlags };
}

function extractScreeningQuestions(input: JobInput) {
  const explicitQuestions = input.screeningQuestions
    ?.split("\n")
    .map((line) => line.replace(/^[-•\d.)\s]+/, "").trim())
    .filter((line) => line.endsWith("?"));

  if (explicitQuestions?.length) return unique(explicitQuestions);

  const text = `${input.title}\n${input.description}`;
  const questionLines = text
    .split("\n")
    .map((line) => line.replace(/^[-•▎\d.)\s]+/, "").trim())
    .filter((line) => line.endsWith("?") && line.length > 12);

  return unique(questionLines).slice(0, 6);
}

function routeAccount(text: string, score: number): { accountRoute: AccountRoute; accountReason: string } {
  if (
    includesAny(text, [
      "team",
      "agency",
      "multiple developers",
      "designer",
      "qa",
      "devops",
      "end-to-end team",
      "full product team"
    ])
  ) {
    return {
      accountRoute: "agency",
      accountReason: "The job sounds team-based or multi-discipline, so agency positioning is stronger."
    };
  }

  if (
    includesAny(text, [
      "senior developer",
      "individual developer",
      "solo developer",
      "frontend developer",
      "react native developer",
      "vue developer"
    ])
  ) {
    return {
      accountRoute: "personal",
      accountReason: "The job asks for an individual senior builder, so the personal profile should feel more direct."
    };
  }

  if (score >= 8) {
    return {
      accountRoute: "either",
      accountReason: "Strong fit either way; choose personal for speed or agency if the scope expands."
    };
  }

  return {
    accountRoute: "personal",
    accountReason: "Default to the personal profile unless the client clearly needs a team."
  };
}

function recommendProjects(detectedStack: string[], projectTypes: string[], text: string) {
  const detected = [...detectedStack.map(normalize), ...projectTypes.map(normalize)];

  return portfolioExamples
    .filter((project) => project.proposalReady)
    .map((project) => {
      const tagMatches = project.tags.filter((tag) => {
        const normalizedTag = normalize(tag);
        return detected.some((value) => normalizedTag.includes(value) || value.includes(normalizedTag)) || text.includes(normalizedTag);
      });

      const score = tagMatches.length + (project.tags.some((tag) => text.includes(normalize(tag))) ? 2 : 0);

      return { project, score };
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 4)
    .map(({ project }) => project);
}

function buildScoreSignals(input: JobInput, text: string, detectedStack: string[], projectTypes: string[]) {
  const signals: ScoreSignal[] = [];

  if (detectedStack.some((stack) => strongStacks.includes(stack))) {
    signals.push({
      label: "Strong stack match",
      points: 2,
      detail: `Detected ${detectedStack.filter((stack) => strongStacks.includes(stack)).join(", ")}.`
    });
  }

  if (projectTypes.length > 0) {
    signals.push({
      label: "Project type match",
      points: 2,
      detail: `Matches past work in ${projectTypes.join(", ")}.`
    });
  }

  if (
    includesAny(text, [
      "senior",
      "lead",
      "owner",
      "ownership",
      "architect",
      "build from scratch",
      "end to end",
      "full-stack",
      "mvp",
      "ship fast",
      "iterate",
      "ai coding tools",
      "cursor",
      "claude code"
    ])
  ) {
    signals.push({
      label: "Builder ownership",
      points: 2,
      detail: "Client language suggests they need a senior builder, not just task execution."
    });
  }

  if (includesAny(text, ["long term", "long-term", "ongoing", "future phases", "monthly", "retainer"])) {
    signals.push({
      label: "Long-term potential",
      points: 1,
      detail: "Job mentions ongoing work or future phases."
    });
  }

  const budgetScore = parseBudgetScore(input.budget, text);
  if (budgetScore.points !== 0) {
    signals.push({
      label: budgetScore.points > 0 ? "Healthy budget" : "Budget concern",
      points: budgetScore.points,
      detail: budgetScore.detail
    });
  }

  if (input.description.length > 500 && detectedStack.length > 0) {
    signals.push({
      label: "Specific brief",
      points: 1,
      detail: "Description has enough detail to write a tailored proposal."
    });
  } else if (input.description.length < 180) {
    signals.push({
      label: "Vague brief",
      points: -2,
      detail: "Description is too short to qualify confidently."
    });
  }

  if (includesAny(text, ["unpaid test", "free test", "commission only", "work for free"])) {
    signals.push({
      label: "Unpaid work risk",
      points: -3,
      detail: "Client may be asking for speculative work."
    });
  }

  if (includesAny(text, ["scrape upwork", "auto apply", "bypass", "captcha", "mass apply"])) {
    signals.push({
      label: "Compliance risk",
      points: -3,
      detail: "Job may involve prohibited platform automation or bypassing protections."
    });
  }

  return [...signals, ...analyzeClientHistory(input.clientHistory).signals];
}

export function analyzeJob(input: JobInput): AnalysisResult {
  const combinedText = normalize(
    `${input.title} ${input.description} ${input.budget ?? ""} ${input.clientHistory ?? ""} ${input.screeningQuestions ?? ""}`
  );
  const detectedStack = unique(detectStack(combinedText));
  const projectTypes = unique(detectProjectTypes(combinedText));
  const scoreSignals = buildScoreSignals(input, combinedText, detectedStack, projectTypes);
  const rawScore = scoreSignals.reduce((total, signal) => total + signal.points, 0);
  const score = Math.max(0, Math.min(10, rawScore));
  const recommendedProjects = recommendProjects(detectedStack, projectTypes, combinedText);
  const clientAnalysis = analyzeClientHistory(input.clientHistory);
  const redFlags = [...detectRedFlags(combinedText, input.budget), ...clientAnalysis.redFlags];
  const mandatoryInstructions = detectMandatoryInstructions(`${input.title}\n${input.description}`);
  const account = routeAccount(combinedText, score);
  const screeningQuestions = extractScreeningQuestions(input);
  const portfolioWarnings = portfolioExamples
    .filter((project) => !project.proposalReady)
    .map((project) => `${project.name} is marked ${project.proofStatus}; it will not be inserted into proposals.`);
  const reasons = scoreSignals
    .filter((signal) => signal.points > 0)
    .map((signal) => signal.detail)
    .slice(0, 5);

  if (mandatoryInstructions.length > 0) {
    redFlags.push("Client included a required phrase/check. Confirm manually before submitting.");
  }

  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description.trim(),
    jobUrl: input.jobUrl?.trim(),
    budget: input.budget?.trim(),
    clientName: input.clientName?.trim(),
    clientCountry: input.clientCountry?.trim(),
    clientHistory: input.clientHistory?.trim(),
    screeningQuestions,
    bidStyleNotes: input.bidStyleNotes?.trim(),
    source: input.source?.trim(),
    detectedStack,
    projectTypes,
    score,
    scoreSignals,
    reasons,
    redFlags,
    clientInsights: clientAnalysis.insights,
    portfolioWarnings,
    mandatoryInstructions,
    recommendedProjects,
    accountRoute: account.accountRoute,
    accountReason: account.accountReason,
    status: score >= 8 ? "new" : score < 6 ? "skipped" : "new",
    createdAt: new Date().toISOString()
  };
}
