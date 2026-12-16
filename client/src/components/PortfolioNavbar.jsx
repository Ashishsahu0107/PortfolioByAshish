import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Download, Menu, X } from "lucide-react";
import { useDeveloper } from "../context/DeveloperContext";
import { contentWidth } from "./portfolioStyles";
import { useResumeModal } from "../resume-builder/context/ResumeModalContext";

const links = [
  { label: "About", to: "/about", id: "about", number: "01" },
  { label: "Skills", to: "/skills", id: "skills", number: "02" },
  { label: "Work", to: "/work", id: "projects", number: "03" },
  { label: "Process", to: "/process", id: "process", number: "04" },
  { label: "Experience", to: "/experience", id: "experience", number: "05" },
];

export default function PortfolioNavbar() {
  const { developer } = useDeveloper();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const { openResumeModal } = useResumeModal();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);

      // Section scroll-spy for active indicator
      const sectionIds = [
        "about",
        "skills",
        "projects",
        "process",
        "experience",
        "contact",
      ];
      const scrollPos = window.scrollY + 180;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sectionIds[i]);
          return;
        }
      }
      if (window.scrollY < 180) {
        setActiveSection("");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const initials = developer?.name
    ? developer.name
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "AS";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[800] transition-all duration-300 ${
        scrolled
          ? "border-b border-border/80 bg-canvas/85 backdrop-blur-xl shadow-xs"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      {/* Hairline Scroll Accent Line */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-action/40 to-transparent transition-opacity duration-300"
        style={{ opacity: scrolled ? 1 : 0 }}
        aria-hidden="true"
      />

      <nav
        className={`${contentWidth} flex h-[58px] sm:h-[62px] items-center justify-between`}
        aria-label="Main navigation"
      >
        {/* Unique Monogram Logo */}
        <Link
          className="group flex items-center gap-2 no-underline"
          to="/"
          aria-label={`${developer?.name || "Portfolio"}, return to home`}
        >
          {/* Monogram Emblem */}
          <div className="relative flex size-8 sm:size-[34px] items-center justify-center rounded-lg border border-border/90 bg-surface/90 shadow-xs transition-all duration-300 group-hover:border-action group-hover:bg-surface-alt group-hover:shadow-md group-hover:shadow-action/10">
            <span className="font-mono text-xs sm:text-[13px] font-bold tracking-tight text-primary transition-colors group-hover:text-action">
              {initials}
            </span>
            <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-action animate-pulse" />
          </div>
        </Link>

        {/* Desktop Navigation Links with Animated Bottom Hover Line */}
        <div className="hidden items-center gap-6 lg:gap-8 min-[880px]:flex">
          {links.map((link) => {
            const isActive =
              location.pathname === link.to ||
              (link.to === "/work" && location.pathname === "/projects") ||
              (location.pathname === "/" && activeSection === link.id);
            return (
              <Link
                key={link.to}
                to={link.to}
                className="group relative flex items-center py-2 no-underline"
              >
                <span
                  className={`font-mono text-[11px] font-medium uppercase tracking-[0.08em] transition-colors duration-200 ${
                    isActive
                      ? "text-action font-semibold"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  {link.label}
                </span>

                {/* Animated Bottom Hover Line */}
                <span
                  className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-action transition-all duration-300 ease-out ${
                    isActive
                      ? "w-full shadow-[0_0_8px_var(--color-accent)]"
                      : "w-0 group-hover:w-full group-hover:shadow-[0_0_6px_var(--color-accent)]"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>

        {/* Actions Group (Resume CTA + Mobile Hamburger) */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Resume PDF Template Selector Button */}
          <button
            type="button"
            id="navbar-resume-btn"
            onClick={() => openResumeModal("modern")}
            className="group/resume inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-[9px] sm:text-[10px] font-medium tracking-wider text-secondary transition-all duration-300 hover:border-action hover:bg-surface-alt hover:text-action hover:shadow-xs cursor-pointer shrink-0"
            title="Open Resume PDF Template Selector"
          >
            <Download
              size={12}
              className="transition-transform duration-300 group-hover/resume:-translate-y-0.5 shrink-0"
            />
            <span>
              <span className="hidden min-[360px]:inline">Resume</span>
              <span className="min-[360px]:hidden">CV</span>
              <span className="hidden min-[440px]:inline"> PDF</span>
            </span>
          </button>

          {/* Start a Project CTA Button */}
          <Link
            to="/form/contact"
            id="navbar-start-project-btn"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-action px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-wider text-canvas no-underline transition-all duration-300 hover:bg-action-hover hover:shadow-xs shrink-0"
          >
            <span>Start a Project</span>
            <ArrowUpRight size={12} className="shrink-0" />
          </Link>

          {/* Mobile Hamburger Toggle */}
          <button
            className="grid size-8 place-items-center rounded-lg border border-border bg-surface text-primary transition-colors hover:border-action hover:text-action min-[880px]:hidden cursor-pointer"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="flex flex-col border-b border-border bg-canvas/95 px-6 pb-6 pt-3 backdrop-blur-xl min-[880px]:hidden">
          <div className="flex flex-col space-y-1">
            {links.map((link) => {
              const isActive =
                location.pathname === link.to ||
                (link.to === "/work" && location.pathname === "/projects") ||
                (location.pathname === "/" && activeSection === link.id);
              return (
                <Link
                  className={`group flex items-center justify-between border-b border-border/40 py-2.5 font-serif text-base font-medium no-underline transition-colors ${
                    isActive ? "text-action" : "text-primary hover:text-action"
                  }`}
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-[10px] text-secondary">
                    {link.number}
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openResumeModal("modern");
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-[11px] font-semibold text-primary transition-transform active:scale-95 cursor-pointer"
                >
                  <Download size={13} />
                  <span>Resume PDF</span>
                </button>
                <Link
                  to="/form/contact"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-action px-4 py-1.5 font-mono text-[11px] font-semibold text-canvas no-underline transition-transform active:scale-95"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
              {developer?.location && (
                <span className="font-mono text-[10px] text-secondary">
                  {developer.location}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
