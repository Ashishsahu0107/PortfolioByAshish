import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TabStopPosition,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";

const SKILL_LABELS = {
  languages: "Programming Languages",
  frontend: "Frontend Technologies",
  backend: "Backend Technologies",
  databases: "Databases",
  frameworksLibraries: "Frameworks & Libraries",
  toolsDevOps: "Tools & Platforms",
  coreConcepts: "Core Computer Science Concepts",
};

const TEMPLATE_STYLES = {
  modern: { font: "Georgia", accent: "111827", showRule: false },
  minimal: { font: "Georgia", accent: "18181B", showRule: true },
  classic: { font: "Georgia", accent: "18181B", showRule: true },
  professional: { font: "Calibri", accent: "1E3A8A", showRule: true },
  executive: { font: "Calibri", accent: "1E3A8A", showRule: true },
  developer: { font: "Calibri", accent: "059669", showRule: true },
  elegant: { font: "Georgia", accent: "24483A", showRule: true },
  editorial: { font: "Georgia", accent: "24483A", showRule: true },
  compact: { font: "Calibri", accent: "18181B", showRule: true },
};

function formatLinkText(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function normalizeUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
}

function buildSectionHeading(title, styleCfg) {
  return new Paragraph({
    spacing: { before: 160, after: 60 },
    keepNext: true,
    ...(styleCfg.showRule
      ? {
          border: {
            bottom: {
              color: styleCfg.accent,
              space: 3,
              style: BorderStyle.SINGLE,
              size: 6,
            },
          },
        }
      : {}),
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 21, // 10.5pt
        font: styleCfg.font,
        color: styleCfg.accent,
      }),
    ],
  });
}

function buildDescriptionParagraphs(text, styleCfg) {
  if (!text) return [];
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const hasBullets = lines.some(
    (l) => l.startsWith("•") || l.startsWith("- ") || l.startsWith("* "),
  );

  if (hasBullets) {
    return lines.map(
      (line) =>
        new Paragraph({
          bullet: { level: 0 },
          spacing: { before: 20, after: 20, line: 260 },
          children: [
            new TextRun({
              text: line.replace(/^[•\-*]\s*/, ""),
              size: 20, // 10pt
              font: styleCfg.font,
              color: "1F2937",
            }),
          ],
        }),
    );
  }

  return [
    new Paragraph({
      spacing: { before: 20, after: 40, line: 260 },
      children: [
        new TextRun({
          text,
          size: 20,
          font: styleCfg.font,
          color: "1F2937",
        }),
      ],
    }),
  ];
}

/**
 * Generates and downloads an editable Microsoft Word (.docx) A4 resume
 * preserving layout, typography, spacing, and section hierarchy.
 *
 * @param {object} resumeData - Structured resume data object
 * @param {string} templateId - Active template identifier
 * @param {string} customFileName - Candidate or custom base filename
 * @returns {Promise<boolean>}
 */
export async function exportResumeToDocx(
  resumeData = {},
  templateId = "modern",
  customFileName = "Full-Stack-Developer",
) {
  const {
    personalInfo = {},
    summary = "",
    skills = {},
    workExperience = [],
    projects = [],
    education = [],
    certifications = [],
    achievements = [],
  } = resumeData;

  const styleCfg = TEMPLATE_STYLES[templateId] || TEMPLATE_STYLES.modern;
  const cleanName = (customFileName || personalInfo.fullName || "Resume")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = cleanName.endsWith("_Resume")
    ? `${cleanName}.docx`
    : `${cleanName}_Resume.docx`;

  // A4 printable width: 11906 - (720 * 2) = 10466 twips
  const CONTENT_WIDTH_TWIPS = 10466;
  const children = [];

  // 1. Centered Name
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 60 },
      children: [
        new TextRun({
          text: (personalInfo.fullName || "YOUR FULL NAME").toUpperCase(),
          bold: true,
          size: 36, // 18pt
          font: styleCfg.font,
          color: "000000",
        }),
      ],
    }),
  );

  // 2. Centered Contact Row (Email, Phone, LinkedIn, GitHub)
  const contactRuns = [];
  const pushSeparator = () => {
    if (contactRuns.length > 0) {
      contactRuns.push(
        new TextRun({
          text: "   |   ",
          size: 18,
          font: styleCfg.font,
          color: "6B7280",
        }),
      );
    }
  };

  if (personalInfo.email) {
    pushSeparator();
    contactRuns.push(
      new ExternalHyperlink({
        link: `mailto:${personalInfo.email}`,
        children: [
          new TextRun({
            text: personalInfo.email,
            size: 18,
            font: styleCfg.font,
            color: "111827",
          }),
        ],
      }),
    );
  }
  if (personalInfo.phone) {
    pushSeparator();
    contactRuns.push(
      new TextRun({
        text: personalInfo.phone,
        size: 18,
        font: styleCfg.font,
        color: "111827",
      }),
    );
  }
  if (personalInfo.linkedin) {
    pushSeparator();
    contactRuns.push(
      new ExternalHyperlink({
        link: normalizeUrl(personalInfo.linkedin),
        children: [
          new TextRun({
            text: formatLinkText(personalInfo.linkedin),
            size: 18,
            font: styleCfg.font,
            color: "111827",
          }),
        ],
      }),
    );
  }
  if (personalInfo.github) {
    pushSeparator();
    contactRuns.push(
      new ExternalHyperlink({
        link: normalizeUrl(personalInfo.github),
        children: [
          new TextRun({
            text: formatLinkText(personalInfo.github),
            size: 18,
            font: styleCfg.font,
            color: "111827",
          }),
        ],
      }),
    );
  }

  if (contactRuns.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 120 },
        children: contactRuns,
      }),
    );
  }

  // 3. Professional Summary
  if (summary) {
    children.push(buildSectionHeading("Professional Summary", styleCfg));
    children.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { before: 20, after: 80, line: 260 },
        children: [
          new TextRun({
            text: summary,
            size: 20,
            font: styleCfg.font,
            color: "1F2937",
          }),
        ],
      }),
    );
  }

  // 4. Professional Experience
  if (Array.isArray(workExperience) && workExperience.length > 0) {
    children.push(buildSectionHeading("Professional Experience", styleCfg));
    workExperience.forEach((exp) => {
      const rightText =
        exp.location ||
        [exp.startDate, exp.current ? "Present" : exp.endDate || null]
          .filter(Boolean)
          .join(" – ");

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: TabStopPosition.MAX,
            },
          ],
          children: [
            new TextRun({
              text: exp.title || "",
              bold: true,
              size: 21,
              font: styleCfg.font,
              color: "000000",
            }),
            ...(exp.company
              ? [
                  new TextRun({
                    text: `, ${exp.company}`,
                    italics: true,
                    size: 21,
                    font: styleCfg.font,
                    color: "111827",
                  }),
                ]
              : []),
            ...(rightText
              ? [
                  new TextRun({
                    text: `\t${rightText}`,
                    size: 19,
                    font: styleCfg.font,
                    color: "111827",
                  }),
                ]
              : []),
          ],
        }),
      );

      if (exp.location && (exp.startDate || exp.endDate || exp.current)) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20 },
            children: [
              new TextRun({
                text: `${exp.startDate || ""} – ${exp.current ? "Present" : exp.endDate || ""}`,
                italics: true,
                size: 19,
                font: styleCfg.font,
                color: "374151",
              }),
            ],
          }),
        );
      }

      children.push(...buildDescriptionParagraphs(exp.description, styleCfg));
    });
  }

  // 5. Education
  if (Array.isArray(education) && education.length > 0) {
    children.push(buildSectionHeading("Education", styleCfg));
    education.forEach((edu) => {
      const rightText = edu.location || edu.graduationYear || "";
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 20 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: TabStopPosition.MAX,
            },
          ],
          children: [
            new TextRun({
              text: edu.degree || "",
              bold: true,
              size: 21,
              font: styleCfg.font,
              color: "000000",
            }),
            ...(edu.institution
              ? [
                  new TextRun({
                    text: `, ${edu.institution}`,
                    italics: true,
                    size: 21,
                    font: styleCfg.font,
                    color: "111827",
                  }),
                ]
              : []),
            ...(rightText
              ? [
                  new TextRun({
                    text: `\t${rightText}`,
                    size: 19,
                    font: styleCfg.font,
                    color: "111827",
                  }),
                ]
              : []),
          ],
        }),
      );

      const metaParts = [
        edu.gradeGpa,
        edu.location && edu.graduationYear ? edu.graduationYear : null,
      ].filter(Boolean);

      if (metaParts.length > 0) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 20 },
            children: [
              new TextRun({
                text: metaParts.join("   "),
                italics: true,
                size: 19,
                font: styleCfg.font,
                color: "1F2937",
              }),
            ],
          }),
        );
      }

      if (edu.details) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 40 },
            children: [
              new TextRun({
                text: edu.details,
                size: 19,
                font: styleCfg.font,
                color: "374151",
              }),
            ],
          }),
        );
      }
    });
  }

  // 6. Technical Skills (2-Column Borderless Table)
  const skillEntries = Object.entries(skills).filter(
    ([, arr]) => Array.isArray(arr) && arr.length > 0,
  );

  if (skillEntries.length > 0) {
    children.push(buildSectionHeading("Technical Skills", styleCfg));

    const noBorder = {
      style: BorderStyle.NONE,
      size: 0,
      color: "FFFFFF",
    };
    const cellBorders = {
      top: noBorder,
      bottom: noBorder,
      left: noBorder,
      right: noBorder,
    };

    const rows = [];
    for (let i = 0; i < skillEntries.length; i += 2) {
      const pair = [skillEntries[i], skillEntries[i + 1]];
      rows.push(
        new TableRow({
          children: pair.map((entry) => {
            if (!entry) {
              return new TableCell({
                width: {
                  size: Math.floor(CONTENT_WIDTH_TWIPS / 2),
                  type: WidthType.DXA,
                },
                borders: cellBorders,
                children: [new Paragraph({ text: "" })],
              });
            }
            const [key, items] = entry;
            const label =
              SKILL_LABELS[key] ||
              key
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (s) => s.toUpperCase());

            return new TableCell({
              width: {
                size: Math.floor(CONTENT_WIDTH_TWIPS / 2),
                type: WidthType.DXA,
              },
              borders: cellBorders,
              margins: { top: 40, bottom: 60, right: 160, left: 0 },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 20 },
                  children: [
                    new TextRun({
                      text: label,
                      bold: true,
                      size: 20,
                      font: styleCfg.font,
                      color: "000000",
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 20, line: 240 },
                  children: [
                    new TextRun({
                      text: items.join(", "),
                      size: 19,
                      font: styleCfg.font,
                      color: "1F2937",
                    }),
                  ],
                }),
              ],
            });
          }),
        }),
      );
    }

    children.push(
      new Table({
        width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
        rows,
      }),
    );
  }

  // 7. Key Achievements
  if (Array.isArray(achievements) && achievements.length > 0) {
    children.push(buildSectionHeading("Key Achievements", styleCfg));
    achievements.forEach((ach) => {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 10 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: TabStopPosition.MAX,
            },
          ],
          children: [
            new TextRun({
              text: ach.title || "",
              bold: true,
              size: 20,
              font: styleCfg.font,
              color: "000000",
            }),
            ...(ach.year
              ? [
                  new TextRun({
                    text: `\t${ach.year}`,
                    size: 19,
                    font: styleCfg.font,
                    color: "374151",
                  }),
                ]
              : []),
          ],
        }),
      );
      if (ach.description) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 40, line: 240 },
            children: [
              new TextRun({
                text: ach.description,
                size: 19,
                font: styleCfg.font,
                color: "1F2937",
              }),
            ],
          }),
        );
      }
    });
  }

  // 8. Projects
  if (Array.isArray(projects) && projects.length > 0) {
    children.push(buildSectionHeading("Projects", styleCfg));
    projects.forEach((proj) => {
      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: [
            new TextRun({
              text: proj.name || "",
              bold: true,
              size: 21,
              font: styleCfg.font,
              color: "000000",
            }),
            ...(proj.technologies
              ? [
                  new TextRun({
                    text: `, ${proj.technologies}`,
                    italics: true,
                    size: 20,
                    font: styleCfg.font,
                    color: "1F2937",
                  }),
                ]
              : []),
          ],
        }),
      );
      children.push(...buildDescriptionParagraphs(proj.description, styleCfg));
    });
  }

  // 9. Certifications & Activities
  if (Array.isArray(certifications) && certifications.length > 0) {
    children.push(buildSectionHeading("Certifications & Activities", styleCfg));
    certifications.forEach((cert) => {
      children.push(
        new Paragraph({
          spacing: { before: 30, after: 30 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: TabStopPosition.MAX,
            },
          ],
          children: [
            new TextRun({
              text: cert.name || "",
              bold: true,
              size: 20,
              font: styleCfg.font,
              color: "000000",
            }),
            ...(cert.issuer
              ? [
                  new TextRun({
                    text: ` — ${cert.issuer}`,
                    italics: true,
                    size: 19,
                    font: styleCfg.font,
                    color: "374151",
                  }),
                ]
              : []),
            ...(cert.date
              ? [
                  new TextRun({
                    text: `\t${cert.date}`,
                    size: 19,
                    font: styleCfg.font,
                    color: "111827",
                  }),
                ]
              : []),
          ],
        }),
      );
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width (210mm)
              height: 16838, // A4 height (297mm)
            },
            margin: {
              top: 720,
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
