import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const CAPTURE_WIDTH_PX = 794; // 96 DPI A4 width

/**
 * Generates and downloads a print-ready, high-resolution A4 PDF from an HTML element
 * with smart line-aware multi-page slicing, selectable/searchable vector text overlay,
 * and clickable hyperlinks.
 *
 * @param {HTMLElement} element - The root A4 resume element to capture
 * @param {string} candidateName - Candidate's name for meaningful filename
 * @returns {Promise<boolean>}
 */
export async function exportResumeToPdf(
  element,
  candidateName = "Full-Stack-Developer",
) {
  if (!element) {
    throw new Error("Resume document element not found for export");
  }

  const cleanName = (candidateName || "Full_Stack_Developer")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `${cleanName}_Resume.pdf`;

  // Ensure web fonts and images are fully loaded before layout measurement & capture
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const imgs = Array.from(element.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    }),
  );

  // Convert modern CSS color functions (oklch, oklab, color-mix, color) to rgb/rgba
  // because html2canvas v1.4.1 cannot parse oklch() emitted by Tailwind CSS v4.
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 1;
  colorCanvas.height = 1;
  const colorCtx = colorCanvas.getContext("2d", { willReadFrequently: true });

  const toRgbaString = (cssColor) => {
    if (!colorCtx || !cssColor) return cssColor;
    try {
      colorCtx.clearRect(0, 0, 1, 1);
      colorCtx.fillStyle = "rgba(0, 0, 0, 0)";
      colorCtx.fillStyle = cssColor;
      colorCtx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = colorCtx.getImageData(0, 0, 1, 1).data;
      if (a === 255) return `rgb(${r}, ${g}, ${b})`;
      return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
    } catch {
      return cssColor;
    }
  };

  const UNSUPPORTED_COLOR_FN = /(?:oklch|oklab|color-mix|color)\(/i;
  const hasUnsupportedColor = (value) =>
    typeof value === "string" && UNSUPPORTED_COLOR_FN.test(value);

  const replaceUnsupportedColors = (value) => {
    if (!hasUnsupportedColor(value)) return value;

    let result = "";
    let i = 0;
    while (i < value.length) {
      const slice = value.slice(i);
      const match = slice.match(/^(?:oklch|oklab|color-mix|color)\(/i);
      if (match) {
        const start = i;
        let depth = 0;
        let j = i + match[0].length - 1;
        for (; j < value.length; j++) {
          if (value[j] === "(") depth++;
          else if (value[j] === ")") {
            depth--;
            if (depth === 0) {
              j++;
              break;
            }
          }
        }
        result += toRgbaString(value.slice(start, j));
        i = j;
      } else {
        result += value[i];
        i++;
      }
    }
    return result;
  };

  // Extracted from cloned DOM at true 794px A4 scale for selectable text & clickable links
  const textFragments = [];
  const linkAnnotations = [];

  try {
    // Use 4x scale (384 DPI) when within browser max canvas height (~30k px)
    const estimatedHeight = Math.max(1123, element.scrollHeight || 1123);
    const captureScale = Math.max(
      2,
      Math.min(4, Math.floor(30000 / estimatedHeight)),
    );

    const canvas = await html2canvas(element, {
      scale: captureScale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      onclone: (clonedDoc, clonedEl) => {
        // Reset any preview scale transforms so capture occurs at true 100% (794px width)
        clonedEl.style.transform = "none";
        clonedEl.style.margin = "0";
        clonedEl.style.boxShadow = "none";
        clonedEl.style.width = `${CAPTURE_WIDTH_PX}px`;
        clonedEl.style.maxWidth = `${CAPTURE_WIDTH_PX}px`;
        clonedEl.style.overflow = "visible";
        clonedEl.style.webkitFontSmoothing = "antialiased";
        clonedEl.style.textRendering = "geometricPrecision";

        let parent = clonedEl.parentElement;
        while (parent && parent !== clonedDoc.body) {
          parent.style.transform = "none";
          parent.style.overflow = "visible";
          parent = parent.parentElement;
        }

        // 1. Rewrite oklch/oklab/color-mix inside cloned <style> tags
        clonedDoc.querySelectorAll("style").forEach((styleTag) => {
          if (styleTag.textContent) {
            styleTag.textContent = replaceUnsupportedColors(
              styleTag.textContent,
            );
          }
        });

        // 2. Recursively rewrite rules in accessible stylesheets
        const sanitizeCssRuleList = (rules) => {
          if (!rules) return;
          for (let i = 0; i < rules.length; i++) {
            const rule = rules[i];
            if (rule.style) {
              for (let j = 0; j < rule.style.length; j++) {
                const propName = rule.style[j];
                const propVal = rule.style.getPropertyValue(propName);
                if (hasUnsupportedColor(propVal)) {
                  rule.style.setProperty(
                    propName,
                    replaceUnsupportedColors(propVal),
                    rule.style.getPropertyPriority(propName),
                  );
                }
              }
            }
            if (rule.cssRules) {
              sanitizeCssRuleList(rule.cssRules);
            }
          }
        };

        try {
          const allSheets = [
            ...Array.from(clonedDoc.styleSheets || []),
            ...Array.from(clonedDoc.adoptedStyleSheets || []),
          ];
          allSheets.forEach((sheet) => {
            try {
              sanitizeCssRuleList(sheet.cssRules);
            } catch {
              // Ignore cross-origin stylesheet restrictions
            }
          });
        } catch {
          // Ignore stylesheet enumeration errors
        }

        // 3. Inline safe RGB colors on clonedEl & ancestors if any computed value still uses oklch
        const colorProps = [
          "color",
          "backgroundColor",
          "borderTopColor",
          "borderRightColor",
          "borderBottomColor",
          "borderLeftColor",
          "outlineColor",
          "textDecorationColor",
          "fill",
          "stroke",
          "boxShadow",
          "textShadow",
          "backgroundImage",
        ];

        const targets = [
          clonedDoc.documentElement,
          clonedDoc.body,
          clonedEl,
          ...clonedEl.querySelectorAll("*"),
        ];

        const view = clonedDoc.defaultView || window;
        targets.forEach((node) => {
          if (!node || !node.style) return;
          const computed = view.getComputedStyle(node);
          colorProps.forEach((prop) => {
            const val = computed[prop];
            if (hasUnsupportedColor(val)) {
              node.style[prop] = replaceUnsupportedColors(val);
            }
          });
        });

        // 4. Measure text nodes & links in the unscaled cloned DOM for selectable PDF text layer
        try {
          const rootRect = clonedEl.getBoundingClientRect();
          if (rootRect.width > 0) {
            const pxToMm = A4_WIDTH_MM / rootRect.width;

            // Extract links
            clonedEl.querySelectorAll("a[href]").forEach((anchor) => {
              const href = anchor.getAttribute("href");
              if (!href || href.startsWith("#")) return;
              const r = anchor.getBoundingClientRect();
              if (r.width <= 0 || r.height <= 0) return;
              linkAnnotations.push({
                href,
                xMm: (r.left - rootRect.left) * pxToMm,
                yMm: (r.top - rootRect.top) * pxToMm,
                widthMm: r.width * pxToMm,
                heightMm: r.height * pxToMm,
              });
            });

            // Extract visible text nodes line-by-line
            const walker = clonedDoc.createTreeWalker(
              clonedEl,
              NodeFilter.SHOW_TEXT,
              {
                acceptNode(node) {
                  if (!node.nodeValue || !node.nodeValue.trim()) {
                    return NodeFilter.FILTER_REJECT;
                  }
                  const el = node.parentElement;
                  if (!el) return NodeFilter.FILTER_REJECT;
                  const tag = el.tagName;
                  if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG") {
                    return NodeFilter.FILTER_REJECT;
                  }
                  const style = view.getComputedStyle(el);
                  if (
                    style.display === "none" ||
                    style.visibility === "hidden" ||
                    parseFloat(style.opacity) === 0
                  ) {
                    return NodeFilter.FILTER_REJECT;
                  }
                  return NodeFilter.FILTER_ACCEPT;
                },
              },
            );

            let currentNode;
            while ((currentNode = walker.nextNode())) {
              const el = currentNode.parentElement;
              const style = view.getComputedStyle(el);
              const fontSizePx = parseFloat(style.fontSize) || 12;
              const fontSizePt = Math.max(4, fontSizePx * 0.75);
              const fontWeight = parseInt(style.fontWeight, 10) || 400;
              const isBold = fontWeight >= 600 || style.fontWeight === "bold";
              const isItalic = style.fontStyle === "italic";
              const familyLower = (style.fontFamily || "").toLowerCase();

              let pdfFont = "helvetica";
              if (
                familyLower.includes("mono") ||
                familyLower.includes("courier") ||
                familyLower.includes("fira") ||
                familyLower.includes("jetbrains")
              ) {
                pdfFont = "courier";
              } else if (
                familyLower.includes("serif") ||
                familyLower.includes("georgia") ||
                familyLower.includes("times") ||
                familyLower.includes("garamond")
              ) {
                pdfFont = "times";
              }

              const pdfStyle =
                isBold && isItalic
                  ? "bolditalic"
                  : isBold
                    ? "bold"
                    : isItalic
                      ? "italic"
                      : "normal";

              const range = clonedDoc.createRange();
              range.selectNodeContents(currentNode);
              const rects = Array.from(range.getClientRects());
              if (rects.length === 0) continue;

              // Group into single line if only 1 rect, otherwise distribute text proportionally
              const fullText = currentNode.nodeValue.replace(/\s+/g, " ");
              if (rects.length === 1) {
                const r = rects[0];
                if (r.width > 0 && r.height > 0) {
                  textFragments.push({
                    text: fullText.trim(),
                    xMm: (r.left - rootRect.left) * pxToMm,
                    yMm: (r.top - rootRect.top) * pxToMm,
                    heightMm: r.height * pxToMm,
                    fontSizePt,
                    pdfFont,
                    pdfStyle,
                  });
                }
              } else {
                const totalRectWidth = rects.reduce((s, r) => s + r.width, 0);
                let charOffset = 0;
                rects.forEach((r, idx) => {
                  if (r.width <= 0 || r.height <= 0) return;
                  const share =
                    idx === rects.length - 1
                      ? fullText.length - charOffset
                      : Math.round(
                          (r.width / Math.max(1, totalRectWidth)) *
                            fullText.length,
                        );
                  const sliceText = fullText
                    .slice(charOffset, charOffset + share)
                    .trim();
                  charOffset += share;
                  if (sliceText) {
                    textFragments.push({
                      text: sliceText,
                      xMm: (r.left - rootRect.left) * pxToMm,
                      yMm: (r.top - rootRect.top) * pxToMm,
                      heightMm: r.height * pxToMm,
                      fontSizePt,
                      pdfFont,
                      pdfStyle,
                    });
                  }
                });
              }
            }
          }
        } catch {
          // Non-fatal: PDF image output still succeeds if text layer extraction skips
        }
      },
    });

    const canvasPageHeight = Math.round(
      (canvas.width * A4_HEIGHT_MM) / A4_WIDTH_MM,
    );
    const totalHeight = canvas.height;
    const pxPerMm = canvas.width / A4_WIDTH_MM;

    // Build smart, line-aware page slices so text lines are not cut in half
    // Allow ~3 CSS px subpixel tolerance so a 1-page A4 resume stays 1 page without distortion
    const onePageTolerancePx = captureScale * 3;
    const pageSlices = [];
    if (totalHeight <= canvasPageHeight + onePageTolerancePx) {
      pageSlices.push({
        startY: 0,
        endY: Math.min(totalHeight, canvasPageHeight),
      });
    } else {
      const srcCtx = canvas.getContext("2d", { willReadFrequently: true });
      let currentY = 0;

      const isRegionBlank = (startY, height) => {
        if (!srcCtx || height <= 0) return true;
        const imgData = srcCtx.getImageData(
          0,
          startY,
          canvas.width,
          height,
        ).data;
        const rowStride = canvas.width * 4;
        const sampleStep = Math.max(1, Math.floor(canvas.width / 160));
        for (let row = 0; row < height; row += 2) {
          const rowOffset = row * rowStride;
          const bgR = imgData[rowOffset];
          const bgG = imgData[rowOffset + 1];
          const bgB = imgData[rowOffset + 2];
          for (let x = 0; x < canvas.width; x += sampleStep) {
            const idx = rowOffset + x * 4;
            const diff =
              Math.abs(imgData[idx] - bgR) +
              Math.abs(imgData[idx + 1] - bgG) +
              Math.abs(imgData[idx + 2] - bgB);
            if (diff > 28) return false;
          }
        }
        return true;
      };

      while (currentY < totalHeight) {
        const idealEndY = currentY + canvasPageHeight;
        if (idealEndY >= totalHeight - onePageTolerancePx) {
          const remaining = totalHeight - currentY;
          if (!isRegionBlank(currentY, remaining)) {
            pageSlices.push({
              startY: currentY,
              endY: Math.min(totalHeight, currentY + canvasPageHeight),
            });
          }
          break;
        }

        let cutY = idealEndY;
        if (srcCtx) {
          // Scan upward up to 10% of page height for a clean whitespace row
          const searchSpan = Math.min(
            Math.round(canvasPageHeight * 0.1),
            idealEndY - currentY - 20,
          );
          const scanStartY = Math.max(currentY + 20, idealEndY - searchSpan);
          const scanHeight = idealEndY - scanStartY;

          if (scanHeight > 0) {
            const imgData = srcCtx.getImageData(
              0,
              scanStartY,
              canvas.width,
              scanHeight,
            ).data;
            const rowStride = canvas.width * 4;
            const sampleStep = Math.max(1, Math.floor(canvas.width / 200));

            for (let row = scanHeight - 1; row >= 0; row--) {
              const rowOffset = row * rowStride;
              // Use edge pixel as page background reference (supports dark/cream sidebars)
              const bgR = imgData[rowOffset];
              const bgG = imgData[rowOffset + 1];
              const bgB = imgData[rowOffset + 2];

              let isBlankRow = true;
              for (let x = 0; x < canvas.width; x += sampleStep) {
                const idx = rowOffset + x * 4;
                const diff =
                  Math.abs(imgData[idx] - bgR) +
                  Math.abs(imgData[idx + 1] - bgG) +
                  Math.abs(imgData[idx + 2] - bgB);
                if (diff > 28) {
                  isBlankRow = false;
                  break;
                }
              }

              if (isBlankRow) {
                cutY = scanStartY + row;
                break;
              }
            }
          }
        }

        pageSlices.push({ startY: currentY, endY: cutY });
        currentY = cutY;
      }
    }

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    pageSlices.forEach((slice, pageIndex) => {
      if (pageIndex > 0) {
        pdf.addPage();
      }

      const sliceHeight = slice.endY - slice.startY;
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = canvasPageHeight;

      const ctx = pageCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

      if (sliceHeight > 0) {
        ctx.drawImage(
          canvas,
          0,
          slice.startY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight,
        );
      }

      const imgData = pageCanvas.toDataURL("image/png");
      pdf.addImage(
        imgData,
        "PNG",
        0,
        0,
        A4_WIDTH_MM,
        A4_HEIGHT_MM,
        undefined,
        "NONE",
      );

      // Overlay invisible selectable/searchable vector text & clickable links for this page
      const pageTopMm = slice.startY / pxPerMm;
      const pageBottomMm = slice.endY / pxPerMm;

      textFragments.forEach((frag) => {
        const centerY = frag.yMm + frag.heightMm * 0.5;
        if (centerY >= pageTopMm && centerY < pageBottomMm) {
          const localBaselineMm = frag.yMm - pageTopMm + frag.heightMm * 0.78;
          try {
            pdf.setFont(frag.pdfFont, frag.pdfStyle);
            pdf.setFontSize(frag.fontSizePt);
            pdf.text(frag.text, frag.xMm, localBaselineMm, {
              renderingMode: "invisible",
            });
          } catch {
            // Skip characters unsupported by standard PDF fonts
          }
        }
      });

      linkAnnotations.forEach((link) => {
        const centerY = link.yMm + link.heightMm * 0.5;
        if (centerY >= pageTopMm && centerY < pageBottomMm) {
          const localYMm = link.yMm - pageTopMm;
          try {
            pdf.link(link.xMm, localYMm, link.widthMm, link.heightMm, {
              url: link.href,
            });
          } catch {
            // Ignore malformed URLs
          }
        }
      });
    });

    pdf.save(filename);
    return true;
  } catch (error) {
    console.error("PDF generation failed:", error);
    throw error;
  }
}
