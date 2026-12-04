import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { CheckCircle2, AlertCircle, Lock, ArrowLeft } from "lucide-react";
import Skeleton from "../components/Skeleton";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";
import { trackFeedbackSubmitted } from "../utils/geoAnalytics";

const Answer: React.FC = () => {
  const [questionData, setQuestionData] = useState({
    question: "",
    username: "",
    createdAt: "",
  });
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [countdown, setCountdown] = useState(10);
  const [autoRedirect, setAutoRedirect] = useState(true);
  const { feedbackId } = useParams();
  const navigate = useNavigate();

  useTop();
  usePageMeta({
    title: questionData.question
      ? `${questionData.question} — AnonBoard`
      : "Submit Anonymous Feedback — AnonBoard",
    description:
      "Share an honest anonymous reply on this AnonBoard prompt with no account or login required.",
    path: `/feedback/${feedbackId || ""}`,
  });

  useEffect(() => {
    const fetchQuestion = async () => {
      setLoading(true);
      setFetchError("");
      try {
        const token = localStorage.getItem("token");
        const resp = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/feedback/${feedbackId}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );
        if (!resp.ok) {
          throw new Error(resp.status === 404 ? "This feedback board could not be found." : "Failed to load this feedback board.");
        }

        const data = await resp.json();
        if (!data.visible) {
          setQuestionData({
            question: data.content,
            username: "Anonymous",
            createdAt: data.createdAt || "",
          });
        } else {
          setQuestionData({
            question: data.content,
            username: data.user?.username || "Unknown",
            createdAt: data.createdAt || "",
          });
        }
      } catch (error) {
        console.error("Error fetching question:", error);
        setFetchError(
          error instanceof Error ? error.message : "Could not load this board."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuestion();
  }, [feedbackId]);

  useEffect(() => {
    if (!submitted || !autoRedirect) return;
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted, autoRedirect, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setSubmitError("");
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");
      const resp = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/feedback/${feedbackId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ answer: answer.trim() }),
        }
      );

      if (!resp.ok) throw new Error("Failed to submit answer");

      trackFeedbackSubmitted();
      setSubmitted(true);
      setAnswer("");
      setCountdown(10);
      setAutoRedirect(true);
    } catch (error) {
      console.error("Error submitting answer:", error);
      setSubmitError("Could not send your reply. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="desk flex-1 py-12 lg:py-16">
        <div className="container max-w-2xl">
          <div className="stock p-6 sm:p-8 space-y-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="desk flex-1 py-12 lg:py-16">
      <div className="container max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink no-underline">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Home</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Lock size={14} aria-hidden="true" />
            <span>Anonymous reply</span>
          </span>
        </div>

        <div className="stock p-6 sm:p-8 space-y-6">
          {questionData.question ? (
            <>
              <div className="flex items-center gap-3.5 pb-5 border-b border-rule">
                <div className="w-11 h-11 rounded-card bg-board text-board-type flex items-center justify-center font-display font-semibold text-lg shrink-0">
                  {questionData.username.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <span className="font-medium text-ink block truncate">
                    {questionData.username}
                  </span>
                  {questionData.createdAt && !Number.isNaN(Date.parse(questionData.createdAt)) && (
                    <time
                      dateTime={questionData.createdAt}
                      className="text-xs text-muted block"
                    >
                      {new Date(questionData.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  )}
                </div>
              </div>

              <div className="border-l-2 border-paid pl-4 py-1">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                  {questionData.question}
                </h1>
              </div>

              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="answer-textarea" className="block text-sm font-medium text-ink-2">
                        Your reply
                      </label>
                      <span className="fig text-xs text-muted">{answer.length} chars</span>
                    </div>
                    <textarea
                      id="answer-textarea"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Write your honest response…"
                      className="field resize-y min-h-36"
                      rows={5}
                      required
                      disabled={submitting}
                      aria-required="true"
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-input border border-error/40 bg-paper p-3 text-sm text-error"
                    >
                      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="btn btn--ink w-full"
                  >
                    {submitting ? "Sending reply…" : "Submit anonymous answer"}
                  </button>
                </form>
              ) : (
                <div className="rounded-card border border-rule bg-paper p-6 space-y-4">
                  <div className="flex items-center gap-2.5 text-success font-medium">
                    <CheckCircle2 size={20} aria-hidden="true" />
                    <span>Your anonymous reply has been recorded.</span>
                  </div>

                  {autoRedirect ? (
                    <p className="text-sm text-muted">
                      Returning home in <span className="fig font-medium text-ink">{countdown}</span> seconds.
                    </p>
                  ) : (
                    <p className="text-sm text-muted">Auto-redirect paused.</p>
                  )}

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate("/")}
                      className="btn btn--ink"
                    >
                      Go to home
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoRedirect(false);
                        setSubmitted(false);
                      }}
                      className="btn btn--quiet"
                    >
                      Send another reply
                    </button>
                    {autoRedirect && (
                      <button
                        type="button"
                        onClick={() => setAutoRedirect(false)}
                        className="btn btn--quiet"
                      >
                        Stay here
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-6 space-y-4">
              <div className="flex items-center gap-2.5 text-error font-medium">
                <AlertCircle size={20} aria-hidden="true" />
                <span>{fetchError || "No question found for this board ID."}</span>
              </div>
              <p className="text-sm text-muted">
                Check the link you received or return home to open another board.
              </p>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="btn btn--ink"
              >
                Go to home
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Answer;
