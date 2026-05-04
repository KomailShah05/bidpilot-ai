export type JobStatus =
  | "new"
  | "skipped"
  | "proposal_generated"
  | "submitted"
  | "replied"
  | "interview"
  | "won"
  | "lost";

export type AccountRoute = "personal" | "agency" | "either";

export type ToneMode = "balanced" | "casual" | "technical" | "short";

export interface ProjectExample {
  id: string;
  name: string;
  links: string[];
  tags: string[];
  pitchAngle: string;
  proofLine: string;
  proposalReady: boolean;
  proofStatus: "verified" | "needs_review";
}

export interface JobInput {
  title: string;
  description: string;
  jobUrl?: string;
  budget?: string;
  clientName?: string;
  clientCountry?: string;
  clientHistory?: string;
  screeningQuestions?: string;
  bidStyleNotes?: string;
  source?: string;
}

export interface ScoreSignal {
  label: string;
  points: number;
  detail: string;
}

export interface MandatoryInstruction {
  phrase: string;
  instruction: string;
  type: "human_check" | "ai_disclosure" | "custom_phrase";
  confidence: number;
}

export interface ScreeningAnswer {
  question: string;
  answer: string;
}

export interface AnalysisResult {
  id: string;
  title: string;
  description: string;
  jobUrl?: string;
  budget?: string;
  clientName?: string;
  clientCountry?: string;
  clientHistory?: string;
  screeningQuestions: string[];
  bidStyleNotes?: string;
  source?: string;
  detectedStack: string[];
  projectTypes: string[];
  score: number;
  scoreSignals: ScoreSignal[];
  reasons: string[];
  redFlags: string[];
  clientInsights: string[];
  portfolioWarnings: string[];
  mandatoryInstructions: MandatoryInstruction[];
  recommendedProjects: ProjectExample[];
  accountRoute: AccountRoute;
  accountReason: string;
  status: JobStatus;
  createdAt: string;
}

export interface ProposalOutput {
  proposal: string;
  screeningAnswers: ScreeningAnswer[];
  selectedProjects: ProjectExample[];
  qualityScore: number;
  evaluationNotes: string[];
  manualReviewWarnings: string[];
  wordCount: number;
  generatedBy: "local-rules" | "openai";
  createdAt: string;
}

export interface SavedBid {
  id: string;
  job: AnalysisResult;
  proposal?: ProposalOutput;
  status: JobStatus;
  updatedAt: string;
}
