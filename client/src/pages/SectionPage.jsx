import { useEffect } from "react";
import PortfolioAbout from "../components/PortfolioAbout";
import PortfolioSkills from "../components/PortfolioSkills";
import PortfolioProjects from "../components/PortfolioProjects";
import PortfolioProcess from "../components/PortfolioProcess";
import PortfolioExperience from "../components/PortfolioExperience";
import PortfolioFooter from "../components/PortfolioFooter";

const SECTION_MAP = {
  about: PortfolioAbout,
  skills: PortfolioSkills,
  work: PortfolioProjects,
  projects: PortfolioProjects,
  process: PortfolioProcess,
  experience: PortfolioExperience,
};

export default function SectionPage({ sectionKey }) {
  const SectionComponent = SECTION_MAP[sectionKey] || PortfolioAbout;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [sectionKey]);

  return (
    <main
      id="main-content"
      className="min-h-screen bg-canvas pt-14 sm:pt-16 flex flex-col justify-between"
    >
      <div className="flex-1">
        <SectionComponent />
      </div>
      <PortfolioFooter />
    </main>
  );
}
