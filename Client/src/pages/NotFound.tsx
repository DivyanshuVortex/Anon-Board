import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import useTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";

const NotFound: React.FC = () => {
  useTop();
  usePageMeta({
    title: "Page Not Found — AnonBoard",
    description: "This AnonBoard page or feedback board could not be found.",
    path: window.location.pathname,
    noIndex: true,
  });

  return (
    <section className="desk flex-1 py-20 px-4 flex items-center justify-center">
      <div className="stock max-w-lg w-full p-8 sm:p-10 space-y-5">
        <p className="fig text-sm text-muted">404</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
          Page not found
        </h1>
        <p className="text-ink-2">
          This board or page is missing or was removed.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link to="/" className="btn btn--ink">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <Link to="/profile" className="btn btn--quiet">
            <span>Open profile</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
