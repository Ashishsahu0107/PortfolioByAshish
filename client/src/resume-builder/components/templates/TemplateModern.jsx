import { Mail, Phone } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "../../../components/icons";

function formatLinkText(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function renderDescription(text) {
  if (!text) return null;
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const hasBullets = lines.some(
    (line) =>
      line.startsWith("•") || line.startsWith("- ") || line.startsWith("* "),
  );

  if (hasBullets) {
    return (
      <ul className="mt-1 list-none pl-2.5 space-y-0.5 text-[11px] leading-[1.4] text-[#1f2937]">
        {lines.map((line, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="shrink-0 font-bold text-[#111827] leading-[1.4]">
              •
            </span>
            <span className="flex-1">{line.replace(/^[•\-*]\s*/, "")}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p className="mt-0.5 text-[11px] leading-[1.38] text-[#1f2937] whitespace-pre-line">
      {text}
    </p>
  );
}

function SectionHeading({ title }) {
  return (
    <h2
      className="text-[12px] font-bold uppercase tracking-wide text-black leading-snug m-0 mb-1.5"
      style={{ breakAfter: "avoid", pageBreakAfter: "avoid" }}
    >
      {title}
    </h2>
  );
}

const SKILL_LABELS = {
  languages: "Programming Languages",
  frontend: "Frontend Technologies",
  backend: "Backend Technologies",
  databases: "Databases",
  frameworksLibraries: "Frameworks & Libraries",
  toolsDevOps: "Tools & Platforms",
  coreConcepts: "Core Computer Science Concepts",
};

export default function TemplateModern({ data }) {
  const {
    personalInfo = {},
    summary = "",
    skills = {},
    workExperience = [],
    projects = [],
    education = [],
    certifications = [],
    achievements = [],
  } = data;

  const skillEntries = Object.entries(skills).filter(
    ([, arr]) => Array.isArray(arr) && arr.length > 0,
  );

  return (
    <div
      className="w-full px-8 py-7 sm:px-10 sm:py-8 text-[11.5px] leading-[1.38]"
      style={{
        fontFamily: 'Georgia, "Times New Roman", Times, serif',
        backgroundColor: "#ffffff",
        color: "#111827",
      }}
    >
      {/* Centered Header */}
      <header className="text-center pb-3">
        <h1 className="text-[22px] sm:text-[24px] font-bold tracking-wide text-black uppercase leading-tight m-0">
          {personalInfo.fullName || "YOUR FULL NAME"}
        </h1>

        {/* Centered Contact Bar: Icon + Email, Icon + Phone, Icon + LinkedIn, Icon + GitHub */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10.5px] leading-snug text-[#111827]">
          {personalInfo.email && (
            <a
              href={`mailto:${personalInfo.email}`}
              className="inline-flex items-center gap-1.5 text-[#111827] no-underline hover:underline"
            >
              <Mail
                size={11}
                className="text-black shrink-0"
                style={{ display: "inline-block", verticalAlign: "middle" }}
              />
              <span>{personalInfo.email}</span>
            </a>
          )}
          {personalInfo.phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone
                size={11}
                className="text-black shrink-0"
                style={{ display: "inline-block", verticalAlign: "middle" }}
              />
              <span>{personalInfo.phone}</span>
            </span>
          )}
          {personalInfo.linkedin && (
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#111827] no-underline hover:underline"
            >
              <LinkedinIcon
                size={11}
                className="text-black shrink-0"
                style={{ display: "inline-block", verticalAlign: "middle" }}
              />
              <span>{formatLinkText(personalInfo.linkedin)}</span>
            </a>
          )}
          {personalInfo.github && (
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#111827] no-underline hover:underline"
            >
              <GithubIcon
                size={11}
                className="text-black shrink-0"
                style={{ display: "inline-block", verticalAlign: "middle" }}
              />
              <span>{formatLinkText(personalInfo.github)}</span>
            </a>
          )}
        </div>
      </header>

      {/* Professional Summary */}
      {summary && (
        <section className="mt-3">
          <SectionHeading title="Professional Summary" />
          <p className="text-[11px] leading-[1.42] text-[#1f2937] text-justify">
            {summary}
          </p>
        </section>
      )}

      {/* Professional Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className="mt-3.5">
          <SectionHeading title="Professional Experience" />
          <div className="space-y-2.5">
            {workExperience.map((exp) => (
              <div
                key={exp.id}
                className="break-inside-avoid"
                style={{ breakInside: "avoid", pageBreakInside: "avoid" }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-[11.5px] text-black">
                    <span className="font-bold">{exp.title}</span>
                    {exp.company && (
                      <span className="italic">, {exp.company}</span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#111827] shrink-0">
                    {exp.location ||
                      [
                        exp.startDate,
                        exp.current ? "Present" : exp.endDate || null,
                      ]
                        .filter(Boolean)
                        .join(" – ")}
                  </span>
                </div>
                {exp.location &&
                  (exp.startDate || exp.endDate || exp.current) && (
                    <div className="text-[10.5px] italic text-[#374151]">
                      {exp.startDate} – {exp.current ? "Present" : exp.endDate}
                    </div>
                  )}
                {renderDescription(exp.description)}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="mt-3.5">
          <SectionHeading title="Education" />
          <div className="space-y-2">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="break-inside-avoid"
                style={{ breakInside: "avoid", pageBreakInside: "avoid" }}
              >
                <div className="flex justify-between items-baseline gap-2">
                  <div className="text-[11.5px] text-black">
                    <span className="font-bold">{edu.degree}</span>
                    {edu.institution && (
                      <span className="italic">, {edu.institution}</span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#111827] shrink-0">
                    {edu.location || edu.graduationYear}
                  </span>
                </div>
                <div className="text-[10.5px] italic text-[#1f2937] flex flex-wrap gap-x-3">
                  {edu.gradeGpa && <span>{edu.gradeGpa}</span>}
                  {edu.location && edu.graduationYear && (
                    <span>{edu.graduationYear}</span>
                  )}
                </div>
                {edu.details && (
                  <p className="text-[10.5px] text-[#374151] mt-0.5">
                    {edu.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Technical Skills (2-Column Grid) */}
      {skillEntries.length > 0 && (
        <section className="mt-3.5">
          <SectionHeading title="Technical Skills" />
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[11px]">
            {skillEntries.map(([key, items]) => (
              <div key={key} className="break-inside-avoid">
                <div className="font-bold text-black">
                  {SKILL_LABELS[key] ||
                    key
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (s) => s.toUpperCase())}
                </div>
                <div className="text-[#1f2937] leading-snug">
                  {items.join(", ")}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Key Achievements */}
      {achievements && achievements.length > 0 && (
        <section className="mt-3.5">
          <SectionHeading title="Key Achievements" />
          <div className="space-y-1.5 text-[11px]">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="break-inside-avoid"
                style={{ breakInside: "avoid", pageBreakInside: "avoid" }}
              >
                <div className="flex justify-between items-baseline gap-2">
                  <span className="font-bold text-black">{ach.title}</span>
                  {ach.year && (
                    <span className="text-[10.5px] text-[#374151] shrink-0">
                      {ach.year}
                    </span>
                  )}
                </div>
                {ach.description && (
                  <p className="text-[#1f2937] leading-snug">
                    {ach.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="mt-3.5">
          <SectionHeading title="Projects" />
          <div className="space-y-2">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="break-inside-avoid"
                style={{ breakInside: "avoid", pageBreakInside: "avoid" }}
              >
                <div className="text-[11.5px] text-black">
                  <span className="font-bold">{proj.name}</span>
                  {proj.technologies && (
                    <span className="italic text-[#1f2937]">
                      , {proj.technologies}
                    </span>
                  )}
                </div>
                {renderDescription(proj.description)}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications & Activities */}
      {certifications && certifications.length > 0 && (
        <section className="mt-3.5">
          <SectionHeading title="Certifications & Activities" />
          <div className="space-y-1 text-[11px]">
            {certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex justify-between items-baseline gap-2 break-inside-avoid"
                style={{ breakInside: "avoid", pageBreakInside: "avoid" }}
              >
                <div>
                  <span className="font-bold text-black">{cert.name}</span>
                  {cert.issuer && (
                    <span className="text-[#374151] italic">
                      {" "}
                      — {cert.issuer}
                    </span>
                  )}
                </div>
                {cert.date && (
                  <span className="text-[#111827] text-[10.5px] shrink-0">
                    {cert.date}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
