import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Sun, Moon, Volume2, VolumeX, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useSound } from "../Hooks/useSound";
import { UserAuthContext } from "../contexts/Usercontext";

const Navbar: React.FC = () => {
  const playSound = useSound();
  const { pathname } = useLocation();
  const { isLoggedIn } = useContext(UserAuthContext);

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem("soundEnabled") === "true";
  });

  const [menuOpen, setMenuOpen] = useState(false);

  const toggleDarkMode = () => {
    playSound();
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
    document.documentElement.dataset.mode = newMode ? "dark" : "light";
    document.documentElement.classList.toggle("dark", newMode);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem("soundEnabled", String(next));
    if (next) {
      playSound();
    }
  };

  useEffect(() => {
    document.documentElement.dataset.mode = darkMode ? "dark" : "light";
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
    { name: "Profile", path: "/profile" },
  ];

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] w-full border-b border-rule bg-paper">
      <nav
        aria-label="Primary"
        className="container flex min-h-20 items-center justify-between gap-4 py-3"
      >
        <Link
          to="/"
          className="font-display text-xl font-semibold tracking-tight text-ink whitespace-nowrap no-underline"
          onMouseEnter={() => playSound()}
        >
          AnonBoard
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <ul className="flex items-center gap-6 list-none m-0 p-0">
            {navLinks.map((link) => (
              <li key={link.name}>
                <Link
                  to={link.path}
                  aria-current={isActive(link.path) ? "page" : undefined}
                  className={`text-sm font-medium whitespace-nowrap transition-[color] duration-200 ${
                    isActive(link.path)
                      ? "text-ink underline decoration-accent-2 decoration-2 underline-offset-4"
                      : "text-muted hover:text-ink no-underline"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 pl-2 border-l border-rule">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
              aria-pressed={soundEnabled}
              title={soundEnabled ? "Sound on" : "Sound off"}
              className="icon-btn"
            >
              {soundEnabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={darkMode}
              title={darkMode ? "Light mode" : "Dark mode"}
              className="icon-btn"
            >
              {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>

            <Link
              to={isLoggedIn ? "/feedback/create" : "/signin"}
              onClick={() => playSound()}
              className="btn btn--sm btn--ink ml-1"
            >
              {isLoggedIn ? (
                <>
                  <Plus size={16} aria-hidden="true" />
                  <span>New board</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundEnabled}
            className="icon-btn"
          >
            {soundEnabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={darkMode}
            className="icon-btn"
          >
            {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(!menuOpen);
              playSound();
            }}
            className="icon-btn"
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-t border-rule bg-paper-2 px-4 py-6"
          >
            <div className="container flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(link.path) ? "page" : undefined}
                  className={`py-2.5 text-base font-medium whitespace-nowrap ${
                    isActive(link.path) ? "text-ink underline decoration-accent-2" : "text-ink-2 no-underline"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-3 mt-1 border-t border-rule flex flex-col gap-2">
                <Link
                  to={isLoggedIn ? "/feedback/create" : "/signin"}
                  onClick={() => {
                    setMenuOpen(false);
                    playSound();
                  }}
                  className="btn btn--ink w-full"
                >
                  {isLoggedIn ? "Create feedback board" : "Sign in"}
                </Link>
                {!isLoggedIn && (
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="btn btn--quiet w-full"
                  >
                    Create account
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
