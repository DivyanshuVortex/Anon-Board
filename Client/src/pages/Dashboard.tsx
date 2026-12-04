import React, { useCallback, useEffect, useContext, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { UserAuthContext } from "../contexts/Usercontext";
import { Trash2, ArrowLeft, Copy, Check, AlertCircle, RefreshCw } from "lucide-react";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";
import { toast } from "react-toastify";
import ConfirmDialog from "../components/ConfirmDialog";
import Skeleton from "../components/Skeleton";

interface ResponseItem {
  id: number;
  content: string;
}

interface FeedbackData {
  content: string;
  user: {
    username: string;
  };
  responses: ResponseItem[];
}

type PendingDelete =
  | { type: "feedback" }
  | { type: "response"; responseId: number }
  | null;

const Dashboard: React.FC = () => {
  const { feedbackId } = useParams<{ feedbackId: string }>();
  const navigate = useNavigate();
  const { user } = useContext(UserAuthContext);

  const [data, setData] = useState<FeedbackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [deleting, setDeleting] = useState(false);

  useTop();
  usePageMeta({
    title: "Board Dashboard — AnonBoard",
    description: "Read incoming anonymous replies and moderate your AnonBoard feedback board.",
    path: `/dashboard/${feedbackId || ""}`,
  });

  const fetchFeedback = useCallback(async (showLoader = false, signal?: AbortSignal) => {
    if (!feedbackId) return;

    if (showLoader) {
      setLoading(true);
      setErrorMsg("");
    }
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/dashboard/${feedbackId}`,
        {
          method: "GET",
          signal,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (!resp.ok) {
        if (resp.status === 401) {
          throw new Error("Please sign in as the board owner to open this dashboard.");
        }
        throw new Error("Failed to fetch board details.");
      }

      const result: FeedbackData[] = await resp.json();
      if (!result || result.length === 0) {
        setData(null);
        setErrorMsg("Board not found or you do not have access to it.");
      } else {
        setData(result[0]);
        setErrorMsg("");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.error("Error fetching feedback:", err);
      if (showLoader) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load this dashboard."
        );
      }
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [feedbackId]);

  useEffect(() => {
    const controller = new AbortController();
    fetchFeedback(true, controller.signal);

    return () => controller.abort();
  }, [fetchFeedback, user]);

  useEffect(() => {
    if (errorMsg || deleting) return;

    const controller = new AbortController();
    const interval = setInterval(() => {
      fetchFeedback(false, controller.signal);
    }, 5000);

    return () => {
      clearInterval(interval);
      controller.abort();
    };
  }, [fetchFeedback, errorMsg, deleting]);

  const handleDeleteResponse = async (responseId: number) => {
    setPendingDelete({ type: "response", responseId });
  };

  const handleDeleteFeedback = async () => {
    setPendingDelete({ type: "feedback" });
  };

  const confirmDelete = async () => {
    if (!pendingDelete || !feedbackId) return;
    setDeleting(true);

    try {
      if (pendingDelete.type === "response") {
        const resp = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/feedback/${feedbackId}/response/${pendingDelete.responseId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (resp.ok) {
          setData((prev) =>
            prev
              ? {
                  ...prev,
                  responses: prev.responses.filter(
                    (r) => r.id !== pendingDelete.responseId
                  ),
                }
              : prev
          );
          toast.success("Response deleted.");
        } else {
          toast.error("Failed to delete response.");
        }
      } else {
        const resp = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/feedback/${feedbackId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (resp.ok) {
          toast.success("Board deleted.");
          navigate("/profile");
        } else {
          toast.error("Failed to delete board.");
        }
      }
    } catch (err) {
      console.error("Error deleting:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const shareUrl = `${window.location.origin}/feedback/${feedbackId}`;
  const answers = data?.responses || [];

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard write denied or unavailable
    }
  };

  return (
    <section className="desk flex-1 py-12">
      <div className="container max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink no-underline"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to profile</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <RefreshCw size={13} aria-hidden="true" />
            <span>Updates every 5s</span>
          </span>
        </div>

        {loading && (
          <div className="stock p-6 sm:p-8 space-y-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        )}

        {!loading && errorMsg && (
          <div className="stock p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2.5 text-error font-medium">
              <AlertCircle size={20} aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/profile" className="btn btn--ink">
                Open profile
              </Link>
              <Link to="/signin" className="btn btn--quiet">
                Sign in
              </Link>
            </div>
          </div>
        )}

        {!loading && data && (
          <div className="space-y-6">
            <div className="stock reveal-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <span className="fig text-xs text-muted block">
                    Board ID: {feedbackId}
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink break-words">
                    {data.content}
                  </h1>
                  <p className="text-sm text-muted">
                    Created by <span className="text-ink-2 font-medium">{data.user?.username || "Unknown"}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={copyShareUrl}
                    className="btn btn--sm btn--card"
                  >
                    {copied ? (
                      <>
                        <Check size={15} className="text-success" aria-hidden="true" />
                        <span>Copied link</span>
                      </>
                    ) : (
                      <>
                        <Copy size={15} aria-hidden="true" />
                        <span>Copy link</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteFeedback}
                    className="btn btn--sm btn--danger"
                    title="Delete board"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Delete board</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="stock reveal-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-rule">
                <h2 className="font-display text-xl text-ink">Responses</h2>
                <span className="fig text-sm font-medium text-paid">
                  {answers.length} {answers.length === 1 ? "reply" : "replies"}
                </span>
              </div>

              {answers.length > 0 ? (
                <ul className="space-y-3 list-none m-0 p-0">
                  {answers.map((ans, idx) => (
                    <li
                      key={ans.id}
                      className="rounded-input border border-rule bg-paper p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <span className="fig text-xs text-muted block">
                          Reply {idx + 1}
                        </span>
                        <p className="text-ink break-words whitespace-pre-wrap leading-relaxed">
                          {ans.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteResponse(ans.id)}
                        className="icon-btn shrink-0 text-error hover:border-error"
                        title="Delete response"
                        aria-label={`Delete reply ${idx + 1}`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-input border border-rule bg-paper p-8 text-center space-y-3">
                  <p className="font-medium text-ink">No responses yet</p>
                  <p className="text-sm text-muted mx-auto max-w-md">
                    Copy your board link and share it to start receiving anonymous answers.
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={copyShareUrl}
                      className="btn btn--sm btn--ink"
                    >
                      {copied ? "Copied link" : "Copy board link"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete?.type === "feedback"
            ? "Delete this feedback board?"
            : "Delete this response?"
        }
        description={
          pendingDelete?.type === "feedback"
            ? "This permanently deletes the question and every anonymous response collected on it."
            : "This permanently removes the selected anonymous reply from your board."
        }
        confirmLabel={
          pendingDelete?.type === "feedback" ? "Delete board" : "Delete response"
        }
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </section>
  );
};

export default Dashboard;
