import { useEffect } from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Info,
  Moon,
  Printer,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { projects } from "../data/projects";
import { notes } from "../data/notes";
import { siteConfig } from "../data/site";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestoreFocus: () => void;
}

export default function CommandPalette({
  open,
  onOpenChange,
  onRestoreFocus,
}: CommandPaletteProps) {
  const navigate = useNavigate();
  const { reducedMotion, toggleMotion } = useMotionPreference();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
        requestAnimationFrame(() => onRestoreFocus());
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onOpenChange, onRestoreFocus]);

  function closeAndRestore() {
    onOpenChange(false);
    requestAnimationFrame(() => onRestoreFocus());
  }

  function go(path: string) {
    onOpenChange(false);
    navigate(path);
  }

  async function copyEmail() {
    if (!siteConfig.email) return;
    try {
      await navigator.clipboard.writeText(siteConfig.email);
    } catch {
      // ignore clipboard restrictions
    }
    closeAndRestore();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/75 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAndRestore();
      }}
    >
      <Command
        label="Portfolio quick navigation"
        aria-label="Command palette"
        className="w-full max-w-xl rounded-sm border border-line-strong bg-ink-raised text-paper shadow-2xl overflow-hidden"
      >
        <div className="flex items-center border-b border-line px-4">
          <Command.Input
            autoFocus
            placeholder="Jump to a case study, note, page, or action..."
            className="w-full bg-transparent py-3.5 text-sm text-paper placeholder:text-paper-dim focus:outline-none"
          />
          <button
            type="button"
            onClick={closeAndRestore}
            className="font-mono text-[10px] text-paper-dim hover:text-paper px-1.5 py-0.5 border border-line rounded-xs shrink-0 cursor-pointer"
          >
            ESC
          </button>
        </div>

        <Command.List className="max-h-[55vh] overflow-y-auto p-2">
          <Command.Empty className="py-8 text-center font-mono text-xs text-paper-dim">
            No matching routes or actions.
          </Command.Empty>

          <Command.Group
            heading="Pages"
            className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-paper-dim"
          >
            <PaletteItem onSelect={() => go("/")} icon={<Home size={14} />}>
              Home — Selected Systems
            </PaletteItem>
            <PaletteItem onSelect={() => go("/notes")} icon={<FileText size={14} />}>
              Technical Notes
            </PaletteItem>
            <PaletteItem onSelect={() => go("/info")} icon={<Info size={14} />}>
              Info &amp; Engineering Process
            </PaletteItem>
            <PaletteItem onSelect={() => go("/resume")} icon={<User size={14} />}>
              Résumé
            </PaletteItem>
          </Command.Group>

          <Command.Group
            heading="System Dossiers"
            className="mt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-paper-dim"
          >
            {projects.map((project) => (
              <PaletteItem
                key={project.slug}
                onSelect={() => go(`/work/${project.slug}`)}
                icon={<FolderGit2 size={14} />}
                hint={project.category}
              >
                {project.name}
              </PaletteItem>
            ))}
          </Command.Group>

          <Command.Group
            heading="Technical Notes"
            className="mt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-paper-dim"
          >
            {notes.map((note) => (
              <PaletteItem
                key={note.slug}
                onSelect={() => go(`/notes/${note.slug}`)}
                icon={<FileText size={14} />}
                hint={note.readingTime}
              >
                {note.title}
              </PaletteItem>
            ))}
          </Command.Group>

          <Command.Group
            heading="Actions"
            className="mt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-paper-dim"
          >
            {siteConfig.email && (
              <PaletteItem onSelect={copyEmail} icon={<Copy size={14} />} hint={siteConfig.email}>
                Copy email address
              </PaletteItem>
            )}
            <PaletteItem
              onSelect={() => {
                window.open(siteConfig.githubUrl, "_blank", "noopener,noreferrer");
                closeAndRestore();
              }}
              icon={<ArrowRight size={14} />}
              hint={`@${siteConfig.githubHandle}`}
            >
              Open GitHub profile
            </PaletteItem>
            {siteConfig.linkedinUrl && (
              <PaletteItem
                onSelect={() => {
                  window.open(siteConfig.linkedinUrl, "_blank", "noopener,noreferrer");
                  closeAndRestore();
                }}
                icon={<ArrowRight size={14} />}
              >
                Open LinkedIn profile
              </PaletteItem>
            )}
            <PaletteItem
              onSelect={() => {
                go("/resume");
                setTimeout(() => window.print(), 150);
              }}
              icon={<Printer size={14} />}
            >
              Open &amp; print résumé
            </PaletteItem>
            <PaletteItem
              onSelect={() => {
                toggleTheme();
                closeAndRestore();
              }}
              icon={theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              hint={theme === "dark" ? "Currently Dark" : "Currently Light"}
            >
              Switch to {theme === "dark" ? "light" : "dark"} mode
            </PaletteItem>
            <PaletteItem
              onSelect={() => {
                toggleMotion();
                closeAndRestore();
              }}
              icon={<Sparkles size={14} />}
              hint={reducedMotion ? "Currently Off" : "Currently On"}
            >
              Toggle motion effects
            </PaletteItem>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}

function PaletteItem({
  children,
  icon,
  hint,
  onSelect,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  hint?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-sm text-sm text-paper cursor-pointer aria-selected:bg-ink-surface aria-selected:text-signal transition-colors"
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="text-paper-dim shrink-0">{icon}</span>
        <span className="truncate">{children}</span>
      </span>
      {hint && (
        <span className="font-mono text-[10px] text-paper-dim shrink-0">
          {hint}
        </span>
      )}
    </Command.Item>
  );
}
