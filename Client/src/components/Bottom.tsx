import React from "react";
import { Link } from "react-router-dom";

const Bottom: React.FC = () => {
  return (
    <footer className="w-full border-t border-rule bg-paper-2 text-ink mt-auto">
      <div className="container py-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <span className="font-display text-base font-semibold text-ink block">
            AnonBoard
          </span>
          <p className="text-sm text-muted">
            Candid feedback without accounts for respondents. Built by Divyanshu.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-sm text-ink-2">
          <Link to="/" className="hover:text-accent-2 transition-[color] duration-200 whitespace-nowrap">
            Home
          </Link>
          <Link to="/about" className="hover:text-accent-2 transition-[color] duration-200 whitespace-nowrap">
            About
          </Link>
          <Link to="/contact" className="hover:text-accent-2 transition-[color] duration-200 whitespace-nowrap">
            Contact
          </Link>
          <a
            href="https://github.com/DivyanshuVortex/Anon-Board"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent-2 transition-[color] duration-200 whitespace-nowrap"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Bottom;
