import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserAuthContext } from "../contexts/Usercontext";
import UseTop from "../Hooks/useTop";
import { usePageMeta } from "../Hooks/usePageMeta";
import { toast } from "react-toastify";
import { Eye, EyeOff, AlertCircle } from "lucide-react";

const Signup: React.FC = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const { setUser, setIsLoggedIn } = useContext(UserAuthContext);
  UseTop();
  usePageMeta({
    title: "Create Account — AnonBoard",
    description:
      "Create a free AnonBoard account to publish anonymous question boards and manage candid replies.",
    path: "/signup",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.msg || "Signup failed. Please review your details.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      localStorage.setItem("token", data.token);
      setUser(data.user);
      setIsLoggedIn(true);
      navigate("/");
    } catch (error) {
      console.error("Error during signup:", error);
      const msg = "Something went wrong. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="desk flex-1 flex items-center justify-center py-12 px-4">
      <div className="stock w-full max-w-md p-8 sm:p-10 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">
            Create account
          </h1>
          <p className="text-sm text-muted">
            Set up your handle so you can create and manage feedback boards.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-input border border-error/40 bg-paper p-3 text-sm text-error"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="username" className="block text-sm font-medium text-ink-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="johndoe"
              required
              disabled={submitting}
              aria-required="true"
              className="field"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-ink-2">
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              disabled={submitting}
              aria-required="true"
              className="field"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-ink-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a password"
                required
                disabled={submitting}
                aria-required="true"
                className="field pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-input text-muted hover:text-ink"
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="btn btn--ink w-full"
          >
            {submitting ? "Creating account…" : "Sign up"}
          </button>
        </form>

        <p className="text-sm text-center text-muted pt-2 border-t border-rule">
          Already have an account?{" "}
          <Link to="/signin" className="font-medium text-ink hover:text-accent-2 underline">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Signup;
