import { useEffect, useRef } from "react";
import { FileEdit, FileText, Loader2 } from "lucide-react";

export default function ExportFormatModal({
  isOpen,
  onClose,
  onDownloadPdf,
  onDownloadDocx,
  isExportingPdf = false,
  isExportingDocx = false,
  templateName = "Modern",
  align = "right",
}) {
  const popoverRef = useRef(null);
  const busy = isExportingPdf || isExportingDocx;

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (e) => {
      if (e.key === "Escape" && !busy) {
        onClose();
      }
    };

    const handleClickOutside = (e) => {
      if (
        !busy &&
        popoverRef.current &&
        !popoverRef.current.parentElement?.contains(e.target)
      ) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, busy]);

  if (!isOpen) return null;

  return (
    <div
      ref={popoverRef}
      role="menu"
      aria-label={`Export options for ${templateName}`}
      className={`absolute top-full mt-2 ${
        align === "left" ? "left-0" : "right-0"
      } z-[1000] w-72 sm:w-80 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 p-2.5 shadow-2xl`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-2 py-1.5 border-b border-zinc-800/80 mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
          Export {templateName}
        </span>
        <span className="text-[10px] font-mono text-zinc-500">A4 Format</span>
      </div>

      <div className="space-y-1.5">
        {/* Option 1: Download as PDF */}
        <button
          type="button"
          role="menuitem"
          onClick={onDownloadPdf}
          disabled={busy}
          className="w-full text-left rounded-lg border border-transparent hover:border-blue-500/40 bg-zinc-900/70 hover:bg-zinc-900 px-3 py-2.5 transition flex items-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
            {isExportingPdf ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <FileText size={15} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white group-hover:text-blue-300 transition">
                {isExportingPdf ? "Generating PDF..." : "Download as PDF"}
              </span>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300">
                .PDF
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 m-0 mt-0.5 truncate">
              Print-ready high-DPI A4 PDF
            </p>
          </div>
        </button>

        {/* Option 2: Download as DOC (.docx) */}
        <button
          type="button"
          role="menuitem"
          onClick={onDownloadDocx}
          disabled={busy}
          className="w-full text-left rounded-lg border border-transparent hover:border-emerald-500/40 bg-zinc-900/70 hover:bg-zinc-900 px-3 py-2.5 transition flex items-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            {isExportingDocx ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <FileEdit size={15} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition">
                {isExportingDocx ? "Generating DOC..." : "Download as DOC"}
              </span>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                .DOCX
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 m-0 mt-0.5 truncate">
              Editable Microsoft Word document
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
