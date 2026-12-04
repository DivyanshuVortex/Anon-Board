import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";
import { trackBoardCreated } from "../utils/geoAnalytics";
import { UserAuthContext } from "../contexts/Usercontext";
import { Copy, Check, Eye, EyeOff, ArrowUpRight, AlertCircle } from "lucide-react";

const Create: React.FC = () => {
  const [question, setQuestion] = useState("");
  const [feedbackId, setFeedbackId] = useState("");
  const [showUser, setShowUser] = useState(true);
  const [link, setLink] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { isLoggedIn, setIsLoggedIn } = useContext(UserAuthContext);

  useTop();
  usePageMeta({
    title: "Create a Feedback Board — AnonBoard",
    description:
      "Write a prompt, choose whether your username stays visible or hidden, and generate a private anonymous feedback link.",
    path: "/feedback/create",
  });

  const hasToken = isLoggedIn || Boolean(localStorage.getItem("token"));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }
    setError("");
    setSubmitting(true);

    const data = { content: question.trim(), type: "text", visible: showUser };
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          setIsLoggedIn(false);
          throw new Error("Please sign in to create a feedback board.");
        }
        throw new Error("Failed to create feedback");
      }

      const result = await response.json();
      setFeedbackId(result.id);
      setLink(true);
      trackBoardCreated(showUser);
    } catch (err) {
      console.error("Error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const feedbackUrl = `${window.location.origin}/feedback/${feedbackId}`;

  const resetForm = () => {
    setQuestion("");
    setFeedbackId("");
    setLink(false);
    setCopied(false);
    setError("");
  };

  return (
    <section className="desk flex-1 py-12 lg:py-16">
      <div className="container max-w-2xl space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
            {link ? "Your board is ready" : "Create a feedback board"}
          </h1>
          <p className="text-ink-2">
            {link
              ? "Share this link anywhere. Anyone who opens it can submit an anonymous answer."
              : "Write one prompt and decide whether respondents see your username."}
          </p>
        </div>

        {!hasToken && !link && (
          <div className="stock p-8 space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              Sign in required to create a board
            </h2>
            <p className="text-sm text-ink-2">
              Only board creators need an account so incoming responses stay tied to your dashboard.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/signin" className="btn btn--ink">
                Sign in
              </Link>
              <Link to="/signup" className="btn btn--quiet">
                Create account
              </Link>
            </div>
          </div>
        )}

        {hasToken && !link && (
          <form onSubmit={handleSubmit} className="stock p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="question-input" className="block text-sm font-medium text-ink-2">
                  Your question
                </label>
                <span className="fig text-xs text-muted">{question.length} chars</span>
              </div>
              <textarea
                id="question-input"
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What is one thing we could improve this month?"
                required
                disabled={submitting}
                aria-required="true"
                className="field resize-y min-h-28"
              />
            </div>

            <div className="groove p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-ink">
                  {showUser ? "Author username visible" : "Author username hidden"}
                </p>
                <p className="text-xs text-muted">
                  {showUser
                    ? "Respondents see your username above the question."
                    : "Respondents see Anonymous instead of your username."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUser((prev) => !prev)}
                aria-pressed={!showUser}
                className="btn btn--sm btn--card shrink-0 whitespace-nowrap"
              >
                {showUser ? (
                  <>
                    <EyeOff size={16} aria-hidden="true" />
                    <span>Hide name</span>
                  </>
                ) : (
                  <>
                    <Eye size={16} aria-hidden="true" />
                    <span>Show name</span>
                  </>
                )}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-input border border-error/40 bg-paper p-3 text-sm text-error"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-rule">
              <Link to="/profile" className="btn btn--quiet">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="btn btn--ink"
              >
                {submitting ? "Generating link…" : "Generate unique link"}
              </button>
            </div>
          </form>
        )}

        {link && (
          <div className="stock reveal-card p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5 border-b border-rule pb-4">
              <span className="text-xs text-muted block">Prompt</span>
              <p className="font-display text-xl font-semibold text-ink break-words">
                {question}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="generated-url" className="block text-sm font-medium text-ink-2">
                Shareable board link
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  id="generated-url"
                  type="text"
                  value={feedbackUrl}
                  readOnly
                  className="field fig text-sm flex-1"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(feedbackUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 3000);
                    } catch {
                      // Clipboard write denied or unavailable
                    }
                  }}
                  className="btn btn--ink shrink-0"
                >
                  {copied ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} aria-hidden="true" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-medium text-ink-2">Share directly</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    feedbackUrl
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--sm btn--quiet"
                >
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                    feedbackUrl
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--sm btn--quiet"
                >
                  X
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    feedbackUrl
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--sm btn--quiet"
                >
                  LinkedIn
                </a>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    feedbackUrl
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--sm btn--quiet"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn--sm btn--quiet"
                >
                  Create another
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="btn btn--sm btn--quiet"
                >
                  Go to home
                </button>
              </div>

              <Link to={`/dashboard/${feedbackId}`} className="btn btn--sm btn--card">
                <span>Open dashboard</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Create;
