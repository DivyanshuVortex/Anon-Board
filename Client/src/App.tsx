import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Bottom from "./components/Bottom";
import UsercontentProvider from "./contexts/UsercontentProvider";
import { ToastContainer } from "react-toastify";
import { trackAiReferralOnce } from "./utils/geoAnalytics";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Signin = lazy(() => import("./pages/Signin"));
const Signup = lazy(() => import("./pages/Signup"));
const Profile = lazy(() => import("./pages/Profile"));
const Create = lazy(() => import("./pages/Create"));
const Answer = lazy(() => import("./pages/Answer"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

import CustomCursor from "./components/CustomCursor";
import SoundModal from "./components/SoundModal";

function App() {
  useEffect(() => {
    trackAiReferralOnce();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <UsercontentProvider>
        <BrowserRouter>
        <div className="min-h-dvh flex flex-col bg-paper text-ink">
          <CustomCursor />
          <Navbar />
          <main className="flex-1 flex flex-col">
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center bg-paper p-8">
                  <div
                    role="status"
                    aria-label="Loading page"
                    className="w-10 h-10 border-2 border-rule-2 border-t-ink rounded-full animate-spin"
                  />
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/signin" element={<Signin />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/feedback/create" element={<Create />} />
                <Route path="/feedback/:feedbackId" element={<Answer />} />
                <Route path="/dashboard/:feedbackId" element={<Dashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Bottom />
          <SoundModal />
        </div>
        </BrowserRouter>
        <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar />
      </UsercontentProvider>
    </MotionConfig>
  );
}

export default App;
