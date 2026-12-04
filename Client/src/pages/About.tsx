import React from "react";
import { Link } from "react-router-dom";
import { PenLine, Link2, ShieldCheck, MessageSquare, Users, Lock } from "lucide-react";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";

const About: React.FC = () => {
  useTop();
  usePageMeta({
    title: "About AnonBoard — How Anonymous Feedback Boards Work",
    description:
      "Learn how AnonBoard lets creators collect anonymous replies with no respondent login, optional author hiding, and private moderation.",
    path: "/about",
  });

  const benefits = [
    {
      icon: Lock,
      title: "Anonymity for respondents",
      detail: "No account or personal details required to answer a board.",
    },
    {
      icon: ShieldCheck,
      title: "Private board management",
      detail: "Only the creator can open the board dashboard and delete responses.",
    },
    {
      icon: Link2,
      title: "Shareable in seconds",
      detail: "Every question generates a short, unique URL you can send anywhere.",
    },
    {
      icon: Users,
      title: "Practical across groups",
      detail: "Works for team retrospectives, student reviews, and community check-ins.",
    },
  ];

  return (
    <div className="bg-paper text-ink">
      <section className="desk border-b border-rule py-16 lg:py-24">
        <div className="container max-w-4xl space-y-5">
          <h1 className="font-display text-ink">About AnonBoard</h1>
          <p className="lead text-ink-2">
            Collect anonymous feedback through one private link, with no respondent login.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 border-b border-rule">
        <div className="container grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="stock p-8 space-y-4">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-input border border-rule text-paid">
              <PenLine size={20} aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-ink">
              Create a question instantly
            </h2>
            <p className="text-ink-2 leading-relaxed">
              Open the creator, write your prompt, and choose whether your username is visible or hidden. Submit to generate a unique board ID that is ready to share right away.
            </p>
          </article>

          <article className="stock p-8 space-y-4">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-input border border-rule text-paid">
              <MessageSquare size={20} aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-ink">
              How it works
            </h2>
            <p className="text-ink-2 leading-relaxed">
              Answers are stored against your board without tying them to a respondent identity. Review incoming replies from your dashboard at any time, suited for team retros, student reviews, or community feedback.
            </p>
          </article>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-ink">Why use AnonBoard</h2>
            <p className="text-ink-2 leading-relaxed">
              Designed to keep the path from question to honest answer uncluttered.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/feedback/create" className="btn btn--ink">
                Create a board
              </Link>
              <Link to="/contact" className="btn btn--quiet">
                Contact
              </Link>
            </div>
          </div>

          <ul className="lg:col-span-7 divide-y divide-rule border-t border-b border-rule list-none m-0 p-0">
            {benefits.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="py-5 flex items-start gap-4">
                  <span className="mt-1 text-paid shrink-0">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg text-ink">{item.title}</h3>
                    <p className="text-ink-2 text-sm sm:text-base">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default About;
