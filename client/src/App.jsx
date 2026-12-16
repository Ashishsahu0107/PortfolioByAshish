import { useRef, useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { gsap } from "gsap";
import { Toaster } from "sonner";

import Navbar from "./components/PortfolioNavbar";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import SectionPage from "./pages/SectionPage";
import NotFound from "./pages/NotFound";
import ResumeBuilderPage from "./pages/ResumeBuilderPage";
import ResumeViewPage from "./pages/ResumeViewPage";
import SecretLoginPage from "./pages/SecretLoginPage";
import RegisterPage from "./pages/RegisterPage";
import AuthPage from "./pages/AuthPage";
import AdminDashboard from "./admin/AdminDashboard";
import PublicFormPage from "./pages/PublicFormPage";
import { useScrollProgress } from "./hooks/useScrollProgress";
import { ResumeModalProvider } from "./resume-builder/context/ResumeModalContext";
import { AuthProvider, ProtectedRoute } from "./auth/AuthContext";
import { DeveloperProvider } from "./context/DeveloperContext";
import { PortfolioDataProvider } from "./context/PortfolioDataContext";

function ScrollProgress() {
  const progress = useScrollProgress();
  return (
    <div
      className="fixed left-0 top-0 z-[1000] h-0.5 bg-action transition-[width] duration-75"
      style={{ width: `${progress}%` }}
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Page scroll progress"
    />
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const routeRef = useRef(null);
  const prevPathRef = useRef(location.pathname);

  useLayoutEffect(() => {
    const prev = prevPathRef.current;
    const current = location.pathname;
    prevPathRef.current = current;

    // Do NOT flash the screen when switching between internal admin tabs
    if (prev.startsWith("/admin") && current.startsWith("/admin")) {
      return;
    }

    // Do NOT flash the screen when switching between login and register
    const isAuthPath = (p) =>
      p === "/login" ||
      p === "/secret-login" ||
      p === "/register" ||
      p === "/secret-register";

    if (isAuthPath(prev) && isAuthPath(current)) {
      return;
    }

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        routeRef.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.2, ease: "power2.out" },
      );
    });
    return () => media.revert();
  }, [location.pathname]);

  return (
    <div ref={routeRef} className="min-h-screen">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<SectionPage sectionKey="about" />} />
        <Route path="/skills" element={<SectionPage sectionKey="skills" />} />
        <Route path="/work" element={<SectionPage sectionKey="work" />} />
        <Route
          path="/projects"
          element={<SectionPage sectionKey="projects" />}
        />
        <Route path="/process" element={<SectionPage sectionKey="process" />} />
        <Route
          path="/experience"
          element={<SectionPage sectionKey="experience" />}
        />
        <Route path="/resume-builder" element={<ResumeBuilderPage />} />
        <Route path="/resume-builder/view" element={<ResumeViewPage />} />
        <Route path="/form/:slug" element={<PublicFormPage />} />
        <Route path="/forms/:slug" element={<PublicFormPage />} />
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route
          path="/secret-login"
          element={<AuthPage initialMode="login" />}
        />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route
          path="/secret-register"
          element={<AuthPage initialMode="register" />}
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

function AppContent({ theme }) {
  const location = useLocation();
  const isFormEmbed =
    (location.pathname.startsWith("/form/") ||
      location.pathname.startsWith("/forms/")) &&
    new URLSearchParams(location.search).get("embed") === "true";
  const isStandalone =
    isFormEmbed ||
    location.pathname.startsWith("/resume-builder") ||
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/secret-login") ||
    location.pathname.startsWith("/register") ||
    location.pathname.startsWith("/secret-register") ||
    location.pathname.startsWith("/admin");

  return (
    <>
      <Toaster
        position="top-right"
        richColors
        closeButton
        expand={false}
        theme={theme === "light" ? "light" : "dark"}
        toastOptions={{
          style: {
            borderRadius: "12px",
            fontSize: "13px",
            fontFamily: "inherit",
          },
        }}
      />
      {!isStandalone && <ScrollProgress />}

      {!isStandalone && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-4 focus:px-6 focus:py-3 focus:bg-[var(--color-accent)] focus:text-[var(--color-background)] focus:font-bold focus:rounded-b-lg focus:z-[9999]"
        >
          Skip to main content
        </a>
      )}

      {!isStandalone && <Navbar />}
      <AnimatedRoutes />
      {!isStandalone && <ScrollToTop />}
    </>
  );
}

export default function App() {
  const theme = "light";

  useLayoutEffect(() => {
    document.documentElement.className = "light";
    const background = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-background")
      .trim();
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", background || "#f7f6f2");
    try {
      localStorage.setItem("portfolio-theme", "light");
    } catch {}
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <PortfolioDataProvider>
          <DeveloperProvider>
            <ResumeModalProvider>
              <AppContent theme={theme} />
            </ResumeModalProvider>
          </DeveloperProvider>
        </PortfolioDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
