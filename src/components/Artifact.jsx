
import {
  Check,
  Code2,
  Copy,
  Eye,
  PanelRightClose,
  PanelRightOpen,
  X,
  Download,
  FileText,
  FileImage,
  FileCode
} from "lucide-react";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { AnimatePresence, easeInOut, motion } from "motion/react";
import Editor from "@monaco-editor/react";

function Artifact() {
  const [collapsed, setCollapsed] = useState(false);
  const artifacts = useSelector(state => state.message.artifacts) || [];

  const [tab, setTab] = useState("code");
  const [activeFile, setActiveFile] = useState(0);
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!artifacts.length) return null;

  const artifact = artifacts[0];

  const files = artifact?.files || [];
  const file = files[activeFile];

  const isCode = artifact?.type === "code";
  const isPdf = artifact?.type === "pdf";
  const isPpt = artifact?.type === "pptx";
  const isImage = artifact?.type === "image";

  const htmlFile = files.find(f => f.name === "index.html");
  const cssFile = files.find(f => f.name === "style.css");
  const jsFile = files.find(f => f.name === "script.js");

  const canPreview = Boolean(htmlFile);

  const previewDoc = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>${cssFile?.content || ""}</style>
    </head>
    <body>
      ${htmlFile?.content || ""}
      <script>${jsFile?.content || ""}</script>
    </body>
    </html>
  `;

  const handleCopy = async () => {
    if (!file?.content) return;

    await navigator.clipboard.writeText(file.content);
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  };

  const detectLanguage = (fileName = "") => {
    const name = fileName.toLowerCase();

    if (name.endsWith(".html")) return "html";
    if (name.endsWith(".css")) return "css";
    if (name.endsWith(".js") || name.endsWith(".jsx")) return "javascript";
    if (name.endsWith(".ts") || name.endsWith(".tsx")) return "typescript";
    if (name.endsWith(".json")) return "json";
    if (name.endsWith(".py")) return "python";
    if (name.endsWith(".java")) return "java";
    if (name.endsWith(".cpp")) return "cpp";

    return "plaintext";
  };

  const PanelContent = ({ onClose }) => {
    return (
      <div className="flex flex-col h-full bg-[#0d0f14]">

        {/* Header */}
        <div className="h-14 px-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0">

          <button
            onClick={onClose ?? (() => setCollapsed(true))}
            className="text-slate-400 hover:text-white"
          >
            {onClose ? <X size={16} /> : <PanelRightClose size={16} />}
          </button>

          <div className="flex items-center gap-2 flex-1 min-w-0">

            {isPdf || isPpt ? (
              <FileText size={17} className="text-indigo-400" />
            ) : isImage ? (
              <FileImage size={17} className="text-indigo-400" />
            ) : (
              <FileCode size={17} className="text-indigo-400" />
            )}

            <div className="text-[13px] font-medium text-slate-200 truncate">
              {artifact?.title || "Generated Artifact"}
            </div>

          </div>

          {/* Code controls */}
          {isCode && (
            <button
              onClick={handleCopy}
              className="text-slate-400 hover:text-white"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          )}

          {/* Download */}
          {(isPdf || isPpt || isImage) && artifact?.url && (
            <a
              href={artifact.url}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs"
            >
              <Download size={13} />
              Download
            </a>
          )}

          {isCode && canPreview && (
            <div className="flex gap-1">
              <button
                onClick={() => setTab("code")}
                className={`px-2 py-1 text-xs rounded ${
                  tab === "code"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400"
                }`}
              >
                Code
              </button>

              <button
                onClick={() => setTab("preview")}
                className={`px-2 py-1 text-xs rounded ${
                  tab === "preview"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400"
                }`}
              >
                <Eye size={12} />
              </button>
            </div>
          )}

        </div>

        {/* Code files */}
        {isCode && tab === "code" && (
          <div className="flex border-b border-white/[0.06] overflow-x-auto shrink-0">

            {files.map((f, index) => (
              <button
                key={f.name || index}
                onClick={() => setActiveFile(index)}
                className={`px-4 py-2.5 text-xs border-r border-white/[0.05] ${
                  activeFile === index
                    ? "text-indigo-400"
                    : "text-slate-400"
                }`}
              >
                {f.name}
              </button>
            ))}

          </div>
        )}

        {/* Main content */}
        <div className="flex-1 overflow-hidden">

          {/* PDF */}
          {isPdf && artifact?.url && (
            <iframe
              src={artifact.url}
              title="PDF Preview"
              className="w-full h-full bg-white"
            />
          )}

          {/* PPT */}
          {isPpt && (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-300">

              <FileText size={64} className="text-orange-400" />

              <h3 className="text-lg font-semibold">
                Presentation Ready
              </h3>

              <p className="text-sm text-slate-400 text-center px-4">
                {artifact.title}
              </p>

              <a
                href={artifact.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm"
              >
                Download PPT
              </a>

            </div>
          )}

          {/* Image */}
          {isImage && (
            <div className="h-full flex flex-col items-center justify-center p-4 gap-4">

              <img
                src={artifact.url}
                alt={artifact.title || "Generated Image"}
                className="max-w-full max-h-[75%] object-contain rounded-lg"
              />

              <a
                href={artifact.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm"
              >
                Download Image
              </a>

            </div>
          )}

          {/* Code Preview */}
          {isCode && tab === "preview" && canPreview ? (
            <iframe
              title="Code Preview"
              srcDoc={previewDoc}
              sandbox="allow-scripts"
              className="w-full h-full bg-white"
            />
          ) : isCode && tab === "code" ? (
            <Editor
              theme="vs-dark"
              language={detectLanguage(file?.name)}
              value={file?.content || ""}
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: "on",
                automaticLayout: true,
                scrollBeyondLastLine: false
              }}
            />
          ) : null}

        </div>

      </div>
    );
  };

  return (
    <>
      {/* Mobile button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-24 right-4 z-40 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs"
      >
        <Code2 size={14} className="inline mr-2" />
        View Artifact
      </button>

      {/* Mobile panel */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/60"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="lg:hidden fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[420px]"
            >
              <PanelContent onClose={() => setMobileOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop panel */}
      <motion.div
        initial={{ width: 400 }}
        animate={{ width: collapsed ? 48 : 400 }}
        transition={{ duration: 0.25, ease: easeInOut }}
        className="hidden lg:flex h-full border-l border-white/[0.06] flex-col overflow-hidden shrink-0"
      >
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="m-3 text-slate-400"
          >
            <PanelRightOpen size={16} />
          </button>
        ) : (
          <PanelContent />
        )}
      </motion.div>
    </>
  );
}

export default Artifact;
