import { analyzeJob } from "@/lib/scoring";
import { resolveJobInput } from "@/lib/active-job";
import type { JobInput } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as JobInput;
    const jobInput = resolveJobInput(body);

    if (!jobInput.title?.trim() || !jobInput.description?.trim()) {
      return Response.json(
        {
          error:
            "URL-only import is not connected for this Upwork link yet. In safe mode, paste the job title/description or use a saved job link."
        },
        { status: 400 }
      );
    }

    return Response.json(analyzeJob(jobInput));
  } catch {
    return Response.json({ error: "Could not analyze this job." }, { status: 500 });
  }
}
