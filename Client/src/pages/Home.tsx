import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserAuthContext } from "../contexts/Usercontext";
import { toast } from "react-toastify";
import { useSound } from "../Hooks/useSound";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";
import { Shield, Zap, MessageSquare, Ghost, EyeOff, ArrowUpRight } from "lucide-react";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const playSound = useSound();
  const [Question, setQuestion] = useState("");
  const { isLoggedIn, setIsLoggedIn } = useContext(UserAuthContext);

  useTop();
  usePageMeta({
    title: "AnonBoard: Candid Anonymous Feedback",
    description:
      "Share one private board link and collect candid anonymous replies without requiring respondent accounts.",
    path: "/",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setIsLoggedIn(true);
  }, [setIsLoggedIn]);

  function handleAnswer() {
    playSound();
    const trimmed = Question.trim();
    if (!trimmed) {
      toast.error("Please enter a board link or ID");
      return;
    }
    try {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const codeId = parts[1] || parts[0];
      if (!codeId) {
        toast.error("Invalid URL or board ID");
        return;
      }
      navigate(`/feedback/${codeId}`);
    } catch {
      if (!trimmed.includes("/")) {
        navigate(`/feedback/${trimmed}`);
      } else {
        const parts = trimmed.split("/").filter(Boolean);
        const codeId = parts[parts.length - 1];
        if (codeId) navigate(`/feedback/${codeId}`);
        else toast.error("Invalid URL or board ID");
      }
    }
  }

  const steps = [
    {
      step: "01",
      title: "Create your space",
      text: "Write one prompt and decide whether your own username stays visible or hidden.",
    },
    {
      step: "02",
      title: "Share the link",
      text: "Drop the board link in a team channel, group chat, or class without asking anyone to register.",
    },
    {
      step: "03",
      title: "Read candid replies",
      text: "Watch responses arrive in your board dashboard and clear out noise with one click.",
    },
  ];

  const guarantees = [
    {
      title: "Invisible to respondents",
      icon: Ghost,
      desc: "No respondent sign-in or profile attached to an answer. People speak without second-guessing.",
    },
    {
      title: "Controlled by the creator",
      icon: Shield,
      desc: "Authenticated board dashboards keep your questions and moderation actions behind your account token.",
    },
    {
      title: "Instant link delivery",
      icon: Zap,
      desc: "Generate a board link in seconds and share it directly or jump into any board from its ID.",
    },
  ];

  return (
    <div className="bg-paper text-ink">
      <section className="desk border-b border-rule min-h-[calc(100dvh-5rem)] flex items-center py-12 lg:py-16">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 enter-up">
            <h1 className="font-display text-ink max-w-[20ch]">
              Ask honestly. Hear what people really think.
            </h1>
            <p className="lead text-ink-2">
              Share one private link and collect candid replies without accounts.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                to={isLoggedIn ? "/feedback/create" : "/signin"}
                onClick={playSound}
                onMouseEnter={playSound}
                className="btn btn--ink shrink-0"
              >
                Start feedback
              </Link>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAnswer();
                }}
                className="flex-1 flex items-center gap-2 min-w-0"
              >
                <label htmlFor="home-board-id" className="visually-hidden">
                  Paste board link or ID
                </label>
                <input
                  id="home-board-id"
                  type="text"
                  placeholder="Paste board link or ID"
                  value={Question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="field flex-1 min-w-0"
                />
                <button
                  type="button"
                  onClick={handleAnswer}
                  className="btn btn--card shrink-0"
                >
                  Open
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-6 enter-up-delay">
            <div className="stock stock--interactive p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 border-b border-rule pb-4">
                <div className="space-y-1 min-w-0">
                  <span className="text-sm text-muted block">Question board</span>
                  <p className="font-display text-2xl sm:text-[1.75rem] leading-tight text-ink">
                    What is one thing our team should change next sprint?
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-input border border-rule text-xs text-ink-2 shrink-0 self-start">
                  <EyeOff size={14} aria-hidden="true" />
                  <span>Author hidden</span>
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-input border border-rule bg-paper p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="fig">Reply 01</span>
                    <span>Anonymous</span>
                  </div>
                  <p className="text-sm text-ink-2">
                    Keep standups under ten minutes and move status updates into one written thread.
                  </p>
                </div>

                <div className="rounded-input border border-rule bg-paper p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="fig">Reply 02</span>
                    <span>Anonymous</span>
                  </div>
                  <p className="text-sm text-ink-2">
                    Give design reviews their own calendar block so engineering specs stop shifting mid-week.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-rule text-sm">
                <span className="text-muted flex items-center gap-2">
                  <MessageSquare size={15} className="shrink-0" aria-hidden="true" />
                  <span>No respondent login required</span>
                </span>
                <span className="stamp-ink fig shrink-0">Live board</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28 border-b border-rule">
        <div className="container space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-ink">Three steps to truth</h2>
            <p className="lead text-muted">
              Every board moves through a simple loop from prompt to candid answers.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 list-none m-0 p-0">
            {steps.map((s) => (
              <li key={s.step} className="stock p-6 sm:p-8 flex flex-col justify-between gap-6">
                <span className="fig text-3xl font-semibold text-paid">{s.step}</span>
                <div className="space-y-2">
                  <h3 className="font-display text-ink">{s.title}</h3>
                  <p className="text-ink-2 text-base leading-relaxed">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-display text-ink">Built for direct answers</h2>
            <p className="lead text-muted">
              Lightweight enough for a quick check-in, structured enough to moderate every reply.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-rule border-t border-b border-rule">
            {guarantees.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="py-6 flex items-start gap-4">
                  <span className="mt-1 text-paid shrink-0">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-ink">{item.title}</h3>
                    <p className="text-ink-2 text-base leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="desk border-t border-rule py-20">
        <div className="container flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-ink">Ready to open a board?</h2>
            <p className="lead text-ink-2">
              Create your free account or jump straight into writing your first question.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isLoggedIn ? (
              <Link
                to="/feedback/create"
                onClick={playSound}
                className="btn btn--ink"
              >
                <span>Create a board</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/signup")}
                onMouseEnter={playSound}
                className="btn btn--ink"
              >
                <span>Create account</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            )}
            <Link to="/about" className="btn btn--card">
              How it works
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
