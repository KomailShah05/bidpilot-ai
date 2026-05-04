"use client";

import { useEffect, useMemo, useState } from "react";
import { activeJob, activeJobUrl, resolveJobInput } from "@/lib/active-job";
import type { AnalysisResult, JobInput, JobStatus, ProposalOutput, SavedBid, ToneMode } from "@/lib/types";

const emptyJob: JobInput = {
  title: "",
  description: "",
  jobUrl: "",
  budget: "",
  clientName: "",
  clientCountry: "",
  clientHistory: "",
  screeningQuestions: "",
  bidStyleNotes: "",
  source: "manual"
};

const statusOptions: JobStatus[] = ["new", "skipped", "proposal_generated", "submitted", "replied", "interview", "won", "lost"];

function decisionLabel(score: number) {
  if (score >= 8) return "Strong fit — review and submit";
  if (score >= 6) return "Maybe — edit before spending connects";
  return "Skip unless there is hidden upside";
}

function statusLabel(status: JobStatus) {
  return status.replace("_", " ");
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function ProposalAssistant() {
  const [jobInput, setJobInput] = useState<JobInput>(activeJob);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [proposal, setProposal] = useState<ProposalOutput | null>(null);
  const [savedBids, setSavedBids] = useState<SavedBid[]>([]);
  const [hasLoadedSavedBids, setHasLoadedSavedBids] = useState(false);
  const [tone, setTone] = useState<ToneMode>("balanced");
  const [includeMandatoryPhrase, setIncludeMandatoryPhrase] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem("upwork-ai-bidder-bids");

      if (!saved) {
        setHasLoadedSavedBids(true);
        return;
      }

      try {
        const parsed = JSON.parse(saved) as SavedBid[];
        setSavedBids(parsed);
      } catch {
        setSavedBids([]);
      } finally {
        setHasLoadedSavedBids(true);
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!hasLoadedSavedBids) return;
    window.localStorage.setItem("upwork-ai-bidder-bids", JSON.stringify(savedBids));
  }, [hasLoadedSavedBids, savedBids]);

  const stats = useMemo(() => {
    return {
      reviewed: savedBids.length,
      generated: savedBids.filter((bid) => bid.proposal).length,
      submitted: savedBids.filter((bid) => ["submitted", "replied", "interview", "won", "lost"].includes(bid.status)).length,
      won: savedBids.filter((bid) => bid.status === "won").length
    };
  }, [savedBids]);

  async function analyzeCurrentJob() {
    setError("");
    setNotice("");
    setProposal(null);
    setIncludeMandatoryPhrase(false);
    setIsAnalyzing(true);

    try {
      const response = await fetch("/api/analyze-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resolveJobInput(jobInput))
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Analysis failed.");
      }

      setAnalysis(data as AnalysisResult);
      setNotice("Job analyzed. Review the score, red flags, and recommended proof.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function generateCurrentProposal(nextTone = tone) {
    if (!analysis) return;

    setError("");
    setNotice("");
    setIsGenerating(true);

    try {
      const response = await fetch("/api/generate-proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job: analysis,
          tone: nextTone,
          includeMandatoryPhrase
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Proposal generation failed.");
      }

      setProposal(data as ProposalOutput);
      setNotice("Proposal generated. Check warnings before copying to Upwork.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Proposal generation failed.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function copyProposal() {
    if (!proposal) return;
    await navigator.clipboard.writeText(proposal.proposal);
    setNotice("Proposal copied. Do a final human read before submitting.");
  }

  async function copyFullSubmission() {
    if (!proposal) return;

    const screeningText = proposal.screeningAnswers.length
      ? `\n\nScreening answers:\n${proposal.screeningAnswers
          .map((answer, index) => `${index + 1}. ${answer.question}\n${answer.answer}`)
          .join("\n\n")}`
      : "";

    await navigator.clipboard.writeText(`${proposal.proposal}${screeningText}`);
    setNotice("Full submission copied, including screening answers.");
  }

  function saveBid() {
    if (!analysis) return;

    const status: JobStatus = proposal ? "proposal_generated" : analysis.status;
    const bid: SavedBid = {
      id: crypto.randomUUID(),
      job: { ...analysis, status },
      proposal: proposal ?? undefined,
      status,
      updatedAt: new Date().toISOString()
    };

    setSavedBids((current) => [bid, ...current.filter((savedBid) => savedBid.job.jobUrl !== analysis.jobUrl)]);
    setNotice("Saved to local tracking dashboard.");
  }

  function clearSavedBids() {
    const currentJobUrl = analysis?.jobUrl || jobInput.jobUrl;

    if (!currentJobUrl) {
      setSavedBids([]);
      setNotice("Cleared saved tracking data.");
      return;
    }

    setSavedBids((current) => current.filter((bid) => bid.job.jobUrl !== currentJobUrl));
    setNotice("Cleared saved tracking data for this job link.");
  }

  function updateSavedStatus(id: string, status: JobStatus) {
    setSavedBids((current) =>
      current.map((bid) =>
        bid.id === id
          ? {
              ...bid,
              status,
              job: { ...bid.job, status },
              updatedAt: new Date().toISOString()
            }
          : bid
      )
    );
  }

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Human-in-the-loop Upwork AI Bidder</p>
          <h1>Find better jobs, draft sharper proposals, and track what closes.</h1>
          <p className="heroText">
            Built for Syed’s personal + agency profiles. The MVP scores jobs, selects proof, detects human-check
            phrases, answers screening questions, and generates proposals for manual review.
          </p>
        </div>
        <div className="guardrail">
          <strong>Safe mode</strong>
          <span>No Upwork login automation</span>
          <span>No auto-submit</span>
          <span>Human approval before every bid</span>
          <span>Saved auto-fill job: {activeJobUrl}</span>
        </div>
      </section>

      <section className="statsGrid" aria-label="Pipeline stats">
        <div className="statCard">
          <span>Reviewed</span>
          <strong>{stats.reviewed}</strong>
        </div>
        <div className="statCard">
          <span>Generated</span>
          <strong>{stats.generated}</strong>
        </div>
        <div className="statCard">
          <span>Submitted</span>
          <strong>{stats.submitted}</strong>
        </div>
        <div className="statCard">
          <span>Won</span>
          <strong>{stats.won}</strong>
        </div>
      </section>

      {(notice || error) && (
        <div className={error ? "alert error" : "alert"}>
          {error || notice}
        </div>
      )}

      <section className="workspace">
        <div className="panel">
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Step 1</p>
              <h2>Paste job details</h2>
            </div>
            <button className="ghostButton" type="button" onClick={() => setJobInput(activeJob)}>
              Load Current Job
            </button>
            <button className="ghostButton" type="button" onClick={() => setJobInput(emptyJob)}>
              Clear Form
            </button>
          </div>

          <label>
            Job title
            <input
              value={jobInput.title}
              onChange={(event) => setJobInput((current) => ({ ...current, title: event.target.value }))}
              placeholder="e.g. Senior React Native developer needed"
            />
          </label>

          <div className="twoCols">
            <label>
              Budget
              <input
                value={jobInput.budget}
                onChange={(event) => setJobInput((current) => ({ ...current, budget: event.target.value }))}
                placeholder="$2,000 fixed or $35/hr"
              />
            </label>
            <label>
              Client country
              <input
                value={jobInput.clientCountry}
                onChange={(event) => setJobInput((current) => ({ ...current, clientCountry: event.target.value }))}
                placeholder="Optional"
              />
            </label>
          </div>

          <label>
            Job link
            <input
              value={jobInput.jobUrl}
              onChange={(event) => setJobInput((current) => ({ ...current, jobUrl: event.target.value }))}
              placeholder="Paste Upwork job link for tracking. The MVP does not scrape protected pages."
            />
            <span className="helperText">
              Paste any Upwork job URL. Saved jobs can auto-fill; new links need pasted details until approved/API-based import is added.
            </span>
          </label>

          <div className="twoCols">
            <label>
              Client name
              <input
                value={jobInput.clientName}
                onChange={(event) => setJobInput((current) => ({ ...current, clientName: event.target.value }))}
                placeholder="Optional, if visible"
              />
            </label>
            <label>
              Source
              <input
                value={jobInput.source}
                onChange={(event) => setJobInput((current) => ({ ...current, source: event.target.value }))}
                placeholder="Manual, saved search, digest email"
              />
            </label>
          </div>

          <label>
            Job description
            <textarea
              value={jobInput.description}
              onChange={(event) => setJobInput((current) => ({ ...current, description: event.target.value }))}
              placeholder="Paste the Upwork job post here..."
              rows={12}
            />
          </label>

          <label>
            Client history / reviews
            <textarea
              value={jobInput.clientHistory}
              onChange={(event) => setJobInput((current) => ({ ...current, clientHistory: event.target.value }))}
              placeholder="Paste client spend, payment verification, hire rate, rating, reviews, previous jobs..."
              rows={6}
            />
          </label>

          <label>
            Screening questions
            <textarea
              value={jobInput.screeningQuestions}
              onChange={(event) => setJobInput((current) => ({ ...current, screeningQuestions: event.target.value }))}
              placeholder="Paste Upwork proposal questions, one per line..."
              rows={5}
            />
          </label>

          <label>
            Winning style notes
            <textarea
              value={jobInput.bidStyleNotes}
              onChange={(event) => setJobInput((current) => ({ ...current, bidStyleNotes: event.target.value }))}
              placeholder="Optional: paste notes from your winning bids or bidder style..."
              rows={4}
            />
          </label>

          <button className="primaryButton" type="button" onClick={analyzeCurrentJob} disabled={isAnalyzing}>
            {isAnalyzing ? "Analyzing..." : "Analyze Job"}
          </button>
        </div>

        <div className="panel">
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Step 2</p>
              <h2>Fit analysis</h2>
            </div>
            {analysis && <span className={`scorePill score${Math.min(10, Math.max(0, analysis.score))}`}>{analysis.score}/10</span>}
          </div>

          {!analysis ? (
            <div className="emptyState">Analyze a job to see fit score, account route, red flags, and suggested proof.</div>
          ) : (
            <div className="analysisStack">
              <div>
                <h3>{decisionLabel(analysis.score)}</h3>
                <p className="muted">{analysis.accountRoute.toUpperCase()} profile suggested — {analysis.accountReason}</p>
              </div>

              <div className="chipGroup">
                {analysis.detectedStack.map((stack) => (
                  <span className="chip" key={stack}>{stack}</span>
                ))}
                {analysis.projectTypes.map((projectType) => (
                  <span className="chip green" key={projectType}>{projectType}</span>
                ))}
              </div>

              <div className="miniGrid">
                <div>
                  <h4>Score signals</h4>
                  <ul>
                    {analysis.scoreSignals.map((signal) => (
                      <li key={`${signal.label}-${signal.detail}`}>
                        <strong>{signal.points > 0 ? `+${signal.points}` : signal.points}</strong> {signal.detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Recommended proof</h4>
                  <ul>
                    {analysis.recommendedProjects.map((project) => (
                      <li key={project.id}>
                        {project.name} <span className="inlineMuted">({project.proofStatus})</span>
                      </li>
                    ))}
                    {analysis.recommendedProjects.length === 0 && <li>Add a manual portfolio example before bidding.</li>}
                  </ul>
                </div>
              </div>

              <div className="miniGrid">
                <div>
                  <h4>Client history</h4>
                  <ul>
                    {analysis.clientInsights.map((insight) => (
                      <li key={insight}>{insight}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Screening questions</h4>
                  <ul>
                    {analysis.screeningQuestions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                    {analysis.screeningQuestions.length === 0 && <li>No screening questions detected.</li>}
                  </ul>
                </div>
              </div>

              {analysis.mandatoryInstructions.length > 0 && (
                <div className="warningBox">
                  <strong>Human-check phrase detected</strong>
                  {analysis.mandatoryInstructions.map((instruction) => (
                    <p key={instruction.phrase}>
                      Client instruction: “{instruction.instruction}”. Phrase: <code>{instruction.phrase}</code>
                    </p>
                  ))}
                  <label className="checkboxLabel">
                    <input
                      type="checkbox"
                      checked={includeMandatoryPhrase}
                      onChange={(event) => setIncludeMandatoryPhrase(event.target.checked)}
                    />
                    I personally read the job and want to include the required phrase.
                  </label>
                </div>
              )}

              {analysis.redFlags.length > 0 && (
                <div className="warningBox">
                  <strong>Review before bidding</strong>
                  <ul>
                    {analysis.redFlags.map((flag) => (
                      <li key={flag}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.portfolioWarnings.length > 0 && (
                <div className="warningBox">
                  <strong>Portfolio link controls</strong>
                  <ul>
                    {analysis.portfolioWarnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="buttonRow">
                <button className="primaryButton" type="button" onClick={() => generateCurrentProposal()} disabled={isGenerating}>
                  {isGenerating ? "Generating..." : "Generate Proposal"}
                </button>
                <button className="ghostButton" type="button" onClick={saveBid}>
                  Save Job
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="panel fullWidth">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">Step 3</p>
            <h2>Proposal draft</h2>
          </div>
          <div className="toneGroup" aria-label="Tone selector">
            {(["balanced", "short", "technical", "casual"] as ToneMode[]).map((toneOption) => (
              <button
                className={tone === toneOption ? "toneButton active" : "toneButton"}
                key={toneOption}
                type="button"
                onClick={() => {
                  setTone(toneOption);
                  if (analysis) void generateCurrentProposal(toneOption);
                }}
              >
                {toneOption}
              </button>
            ))}
          </div>
        </div>

        {!proposal ? (
          <div className="emptyState">Generate a proposal after analysis. The draft will include proof, approach, and smart questions.</div>
        ) : (
          <div className="proposalGrid">
            <div>
              <div className="proposalMeta">
                <span className="scorePill">{proposal.qualityScore}/10 quality</span>
                <span>{proposal.wordCount} words</span>
                <span>{proposal.generatedBy === "openai" ? "OpenAI" : "Local rules"} draft</span>
              </div>
              <pre className="proposalText">{proposal.proposal}</pre>
              <div className="buttonRow">
                <button className="primaryButton" type="button" onClick={copyProposal}>
                  Copy Proposal
                </button>
                <button className="ghostButton" type="button" onClick={copyFullSubmission}>
                  Copy Full Submission
                </button>
                <button className="ghostButton" type="button" onClick={() => generateCurrentProposal()} disabled={isGenerating}>
                  Regenerate
                </button>
                <button className="ghostButton" type="button" onClick={saveBid}>
                  Save Proposal
                </button>
              </div>
            </div>
            <aside className="reviewPanel">
              {proposal.screeningAnswers.length > 0 && (
                <>
                  <h4>Screening answers</h4>
                  <div className="answerStack">
                    {proposal.screeningAnswers.map((answer) => (
                      <div className="answerBlock" key={answer.question}>
                        <strong>{answer.question}</strong>
                        <p>{answer.answer}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <h4>Quality notes</h4>
              <ul>
                {proposal.evaluationNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
              {proposal.manualReviewWarnings.length > 0 && (
                <>
                  <h4>Manual review warnings</h4>
                  <ul>
                    {proposal.manualReviewWarnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </>
              )}
            </aside>
          </div>
        )}
      </section>

      <section className="panel fullWidth">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">Step 4</p>
            <h2>Tracking dashboard</h2>
          </div>
          <span className="muted">Local MVP storage</span>
          {savedBids.length > 0 && (
            <button className="ghostButton" type="button" onClick={clearSavedBids}>
              Clear This Job
            </button>
          )}
        </div>

        {savedBids.length === 0 ? (
          <div className="emptyState">Saved jobs and proposals will appear here for reply/interview/win tracking.</div>
        ) : (
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Score</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {savedBids.map((bid) => (
                  <tr key={bid.id}>
                    <td>
                      <strong>{bid.job.title}</strong>
                      <span>{bid.job.detectedStack.slice(0, 3).join(", ") || "No stack detected"}</span>
                    </td>
                    <td>{bid.job.score}/10</td>
                    <td>{bid.job.accountRoute}</td>
                    <td>
                      <select value={bid.status} onChange={(event) => updateSavedStatus(bid.id, event.target.value as JobStatus)}>
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{dateLabel(bid.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
