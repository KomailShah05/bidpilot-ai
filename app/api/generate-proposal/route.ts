import { generateProposal } from "@/lib/proposal";
import type { AnalysisResult, ToneMode } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      job?: AnalysisResult;
      tone?: ToneMode;
      includeMandatoryPhrase?: boolean;
    };

    if (!body.job) {
      return Response.json({ error: "Analyzed job is required." }, { status: 400 });
    }

    const result = await generateProposal({
      job: body.job,
      tone: body.tone ?? "balanced",
      includeMandatoryPhrase: Boolean(body.includeMandatoryPhrase)
    });

    return Response.json(result);
  } catch {
    return Response.json({ error: "Could not generate proposal." }, { status: 500 });
  }
}
