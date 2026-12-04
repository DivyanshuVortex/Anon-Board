import React from "react";
import { Phone, Mail, Github, Linkedin } from "lucide-react";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";

const XMark: React.FC = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const SocialIcon: React.FC<{ href: string; label: string; icon: React.ReactNode }> = ({
  href,
  label,
  icon,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="btn btn--sm btn--quiet whitespace-nowrap"
  >
    {icon}
    <span>{label}</span>
  </a>
);

const Contact: React.FC = () => {
  useTop();
  usePageMeta({
    title: "Contact — AnonBoard",
    description:
      "Get in touch with the creator of AnonBoard for collaborations, feedback, or source code links.",
    path: "/contact",
  });

  const channels = [
    {
      label: "Email",
      value: "divyanshuchandra9027@gmail.com",
      href: "mailto:divyanshuchandra9027@gmail.com",
      icon: Mail,
    },
    {
      label: "Phone",
      value: "+91 90278 32361",
      href: "tel:+919027832361",
      icon: Phone,
    },
  ];

  return (
    <section className="desk flex-1 py-16 lg:py-24">
      <div className="container max-w-4xl space-y-10">
        <div className="space-y-3">
          <h1 className="font-display text-ink">Contact</h1>
          <p className="lead text-ink-2">
            Reach out for collaborations or feedback on AnonBoard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {channels.map((ch) => {
            const Icon = ch.icon;
            return (
              <a
                key={ch.label}
                href={ch.href}
                className="stock p-6 sm:p-8 flex flex-col gap-3 no-underline hover:bg-paper-2 transition-[background-color] duration-200"
              >
                <span className="inline-flex items-center gap-2 text-sm text-muted">
                  <Icon size={16} className="text-paid" aria-hidden="true" />
                  <span>{ch.label}</span>
                </span>
                <span className="font-display text-lg sm:text-xl font-semibold text-ink break-all">
                  {ch.value}
                </span>
              </a>
            );
          })}
        </div>

        <div className="stock p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl text-ink">Follow along</h2>
            <p className="text-sm text-muted">
              Find source code and updates across these profiles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SocialIcon
              href="https://linkedin.com/in/divyanshu-chandra-66074926b"
              label="LinkedIn"
              icon={<Linkedin size={18} aria-hidden="true" />}
            />
            <SocialIcon
              href="https://github.com/DivyanshuVortex"
              label="GitHub"
              icon={<Github size={18} aria-hidden="true" />}
            />
            <SocialIcon
              href="https://x.com/DivyanshuVortex"
              label="X"
              icon={<XMark />}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
