import { Link } from "react-router-dom";
import { useDeveloper } from "../context/DeveloperContext";
import { contentWidth } from "./portfolioStyles";

export default function PortfolioFooter() {
  const { developer } = useDeveloper();

  const fullName = developer?.name || "Ashish Sahu";
  const role = developer?.role || "Full-Stack Developer";
  const tagline =
    developer?.tagline ||
    "Building modern software for businesses and founders.";

  return (
    <footer className="bg-[#182132] py-12 sm:py-14 text-slate-100">
      <div
        className={`${contentWidth} flex flex-col justify-between gap-8 sm:flex-row sm:items-start`}
      >
        {/* Left: Name, Role & Short Bio */}
        <div className="space-y-3">
          <div>
            <Link
              to="/"
              className="font-display text-base sm:text-lg font-bold uppercase tracking-wide text-white no-underline transition-colors hover:text-action"
            >
              {fullName}
            </Link>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">{role}</p>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
            {tagline}
          </p>
        </div>

        {/* Right: Text Links & Copyright */}
        <div className="flex flex-col gap-3 sm:items-end sm:text-right">
          <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-medium text-white">
            {developer?.github && (
              <a
                href={developer.github}
                target="_blank"
                rel="noreferrer"
                className="text-white no-underline transition-colors hover:text-action"
              >
                GitHub
              </a>
            )}
            {developer?.linkedin && (
              <a
                href={developer.linkedin}
                target="_blank"
                rel="noreferrer"
                className="text-white no-underline transition-colors hover:text-action"
              >
                LinkedIn
              </a>
            )}
            {developer?.email && (
              <a
                href={`mailto:${developer.email}`}
                className="text-white no-underline transition-colors hover:text-action"
              >
                Email
              </a>
            )}
          </div>
          <p className="text-xs text-slate-400 m-0">
            © {new Date().getFullYear()} {fullName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
