import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, type NavigateFunction } from "react-router-dom";
import { UserAuthContext, type User } from "../contexts/Usercontext";
import { Share2, Copy, Check, Eye, EyeOff, Plus, LogOut, ArrowUpRight } from "lucide-react";
import Skeleton from "../components/Skeleton";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";

const ShareButtons: React.FC<{ feedbackId: string }> = ({ feedbackId }) => {
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);
  const feedbackUrl = `${window.location.origin}/feedback/${feedbackId}`;

  const sharing = () => {
    setShare((prev) => !prev);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(feedbackUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard write denied or unavailable
    }
  };

  const openShare = (platform: string) => {
    let url = "";
    switch (platform) {
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          feedbackUrl
        )}`;
        break;
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          feedbackUrl
        )}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          feedbackUrl
        )}`;
        break;
      case "whatsapp":
        url = `https://api.whatsapp.com/send?text=${encodeURIComponent(
          feedbackUrl
        )}`;
        break;
    }
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col items-start md:items-end gap-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={copyLink}
          aria-label="Copy board link"
          className="btn btn--sm btn--quiet"
        >
          {copied ? (
            <>
              <Check size={14} className="text-success" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={sharing}
          aria-expanded={share}
          aria-label="Toggle share options"
          className="btn btn--sm btn--quiet"
        >
          <Share2 size={14} aria-hidden="true" />
          <span>Share</span>
        </button>
      </div>

      {share && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => openShare("facebook")}
            className="px-2.5 py-1 text-xs rounded-input border border-rule bg-paper hover:bg-paper-2 text-ink-2"
          >
            Facebook
          </button>
          <button
            type="button"
            onClick={() => openShare("twitter")}
            className="px-2.5 py-1 text-xs rounded-input border border-rule bg-paper hover:bg-paper-2 text-ink-2"
          >
            X
          </button>
          <button
            type="button"
            onClick={() => openShare("linkedin")}
            className="px-2.5 py-1 text-xs rounded-input border border-rule bg-paper hover:bg-paper-2 text-ink-2"
          >
            LinkedIn
          </button>
          <button
            type="button"
            onClick={() => openShare("whatsapp")}
            className="px-2.5 py-1 text-xs rounded-input border border-rule bg-paper hover:bg-paper-2 text-ink-2"
          >
            WhatsApp
          </button>
        </div>
      )}
    </div>
  );
};

interface FeedbackItem {
  id: string;
  title?: string;
  content?: string;
  visible?: boolean;
  _count?: {
    responses?: number;
  };
}

const FeedbackList: React.FC<{ user: User; navigate: NavigateFunction }> = ({
  user,
  navigate,
}) => {
  const feedbackList = user.feedback as FeedbackItem[];
  if (!Array.isArray(feedbackList) || feedbackList.length === 0) {
    return (
      <div className="rounded-card border border-rule bg-paper p-8 text-center space-y-3">
        <h2 className="font-display text-xl text-ink">No boards created yet</h2>
        <p className="text-sm text-muted mx-auto max-w-md">
          Create your first feedback question to get a private link and collect candid responses.
        </p>
        <div className="pt-1">
          <Link to="/feedback/create" className="btn btn--ink">
            <Plus size={16} aria-hidden="true" />
            <span>Create first board</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-card border border-rule bg-paper">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-rule bg-paper-2 text-sm text-ink-2">
              <th className="py-3 px-4 font-medium w-14">#</th>
              <th className="py-3 px-4 font-medium">Question</th>
              <th className="py-3 px-4 font-medium w-28 text-right">Replies</th>
              <th className="py-3 px-4 font-medium w-32">Author</th>
              <th className="py-3 px-4 font-medium text-right">Share</th>
              <th className="py-3 px-4 font-medium w-32 text-right">Dashboard</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-sm">
            {feedbackList.map((f: FeedbackItem, i: number) => (
              <tr key={f.id || i} className="hover:bg-paper-2/60 transition-[background-color] duration-150">
                <td className="py-3.5 px-4 fig text-muted">{i + 1}</td>
                <td
                  className="py-3.5 px-4 font-medium text-ink max-w-xs truncate"
                  title={f.title || f.content}
                >
                  {f.title || f.content}
                </td>
                <td className="py-3.5 px-4 fig text-right font-medium text-ink">
                  {f._count?.responses ?? 0}
                </td>
                <td className="py-3.5 px-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-2">
                    {f.visible ? (
                      <>
                        <Eye size={14} className="text-paid" aria-hidden="true" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} className="text-muted" aria-hidden="true" />
                        <span>Hidden</span>
                      </>
                    )}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <ShareButtons feedbackId={f.id} />
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/dashboard/${f.id}`, {
                        state: { responseCount: f._count?.responses ?? 0 },
                      })
                    }
                    className="btn btn--sm btn--card"
                  >
                    <span>Open</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {feedbackList.map((f: FeedbackItem, i: number) => (
          <article
            key={f.id || i}
            className="rounded-card border border-rule bg-paper p-5 space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span className="fig">Board {i + 1}</span>
                <span className="inline-flex items-center gap-1 text-ink-2">
                  {f.visible ? (
                    <>
                      <Eye size={13} className="text-paid" aria-hidden="true" />
                      <span>Author visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff size={13} className="text-muted" aria-hidden="true" />
                      <span>Author hidden</span>
                    </>
                  )}
                </span>
              </div>
              <p className="font-medium text-ink break-words">
                {f.title || f.content}
              </p>
              <p className="text-xs text-muted">
                Replies: <span className="fig font-medium text-ink">{f._count?.responses ?? 0}</span>
              </p>
            </div>

            <div className="pt-3 border-t border-rule flex flex-col gap-3">
              <ShareButtons feedbackId={f.id} />
              <button
                type="button"
                onClick={() =>
                  navigate(`/dashboard/${f.id}`, {
                    state: { responseCount: f._count?.responses ?? 0 },
                  })
                }
                className="btn btn--sm btn--ink w-full"
              >
                <span>Open dashboard</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
};

const Profile: React.FC = () => {
  const { user, isLoggedIn, setUser, setIsLoggedIn } =
    useContext(UserAuthContext);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useTop();
  usePageMeta({
    title: "Your Boards & Profile — AnonBoard",
    description: "View, share, and manage all your anonymous feedback boards on AnonBoard.",
    path: "/profile",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoggedIn(false);
      setUser(null);
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/profile`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!res.ok) {
          if (res.status === 401) {
            localStorage.removeItem("token");
          }
          throw new Error("Failed to fetch user profile");
        }
        const data = await res.json();
        setUser(data.user);
        setIsLoggedIn(true);
      } catch {
        setUser(null);
        setIsLoggedIn(false);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [setIsLoggedIn, setUser]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setIsLoggedIn(false);
    navigate("/signin");
  };

  const avatarUrl = user
    ? `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(
        user.username
      )}`
    : "";

  if (loading) {
    return (
      <section className="desk flex-1 py-12">
        <div className="container max-w-5xl">
          <div className="stock p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="desk flex-1 py-12">
      <div className="container max-w-5xl">
        {isLoggedIn && user ? (
          <div className="stock p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-rule">
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={avatarUrl}
                  alt={user.username}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-rule-2 bg-paper-2 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink truncate">
                    {user.username}
                  </h1>
                  <p className="text-sm text-muted truncate">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link to="/feedback/create" className="btn btn--sm btn--ink">
                  <Plus size={16} aria-hidden="true" />
                  <span>New board</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn--sm btn--quiet"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl text-ink">
                  Your boards
                </h2>
                <span className="fig text-sm text-muted">
                  {Array.isArray(user?.feedback) ? user.feedback.length : 0} total
                </span>
              </div>

              <FeedbackList user={user} navigate={navigate} />
            </div>
          </div>
        ) : (
          <div className="stock max-w-md mx-auto p-8 text-center space-y-5">
            <h1 className="font-display text-2xl font-semibold text-ink">
              You’re not logged in
            </h1>
            <p className="text-sm text-muted">
              Sign in or create an account to manage your anonymous feedback boards.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
              <button
                type="button"
                onClick={() => navigate("/signin")}
                className="btn btn--ink flex-1"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="btn btn--quiet flex-1"
              >
                Sign up
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Profile;
