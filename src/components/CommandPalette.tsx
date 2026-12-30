import { useEffect, type ReactNode } from "react";
import { Command } from "cmdk";
import {
  ArrowRight,
  Copy,
  FileText,
  FolderGit2,
  Gamepad2,
  Hash,
  MessageSquare,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import { projects } from "../data/projects";
import { siteConfig } from "../data/site";
import { useMotionPreference } from "../context/MotionContext";
import { useTheme } from "../context/ThemeContext";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestoreFocus: () => void;
}

const SECTIONS = [
  { id: "top", label: "Top" },
  { id: "work", label: "Selected work" },
  { id: "about", label: "How I think" },
  { id: "stack", label: "Stack" },
  { id: "play", label: "Play tic-tac-toe", icon: "game" },
  { id: "notes", label: "Visitor wall", icon: "note" },
  { id: "contact", label: "Contact" },
] as const;

const GROUP_CLASS =
  "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-paper-dim";

/** One-page quick jump: sections, project cards and a few actions. Ctrl/Cmd+K, Esc closes. */
export default function CommandPalette({
  open,
  onOpenChange,
  onRestoreFocus,
}: CommandPaletteProps) {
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

  function jump(hash: string) {
    onOpenChange(false);
    // Setting the hash fires hashchange, so the work cards open themselves.
    window.location.hash = hash;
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
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/70 backdrop-blur-xs animate-rise"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAndRestore();
      }}
    >
      <Command
        label="Quick jump"
        aria-label="Quick jump menu"
        className="animate-pop nb-card w-full max-w-xl overflow-hidden text-paper"
        style={{ ["--accent" as string]: "var(--color-orange)" }}
      >
        <div className="flex items-center gap-2 border-b-2 border-edge px-4">
          <Command.Input
            autoFocus
            placeholder="Jump to a section, project, or action…"
            className="w-full bg-transparent py-4 text-sm text-paper placeholder:text-paper-dim focus:outline-none"
          />
          <button
            type="button"
            onClick={closeAndRestore}
            className="font-mono text-[10px] font-semibold text-paper px-2 py-1 border-2 border-edge rounded-md shrink-0 cursor-pointer hover:bg-signal-subtle"
          >
            ESC
          </button>
        </div>

        <Command.List className="max-h-[55vh] overflow-y-auto p-2">
          <Command.Empty className="py-8 text-center font-mono text-xs text-paper-dim">
            Nothing matches.
          </Command.Empty>

          <Command.Group heading="Sections" className={GROUP_CLASS}>
            {SECTIONS.map((s) => (
              <PaletteItem
                key={s.id}
                onSelect={() => jump(s.id)}
                icon={
                  "icon" in s && s.icon === "game" ? (
                    <Gamepad2 size={14} />
                  ) : "icon" in s && s.icon === "note" ? (
                    <MessageSquare size={14} />
                  ) : (
                    <Hash size={14} />
                  )
                }
              >
                {s.label}
              </PaletteItem>
            ))}
          </Command.Group>

          <Command.Group heading="Projects" className={`mt-2 ${GROUP_CLASS}`}>
            {projects.map((project) => (
              <PaletteItem
                key={project.slug}
                onSelect={() => jump(`work-${project.slug}`)}
                icon={<FolderGit2 size={14} />}
                hint={project.category}
              >
                {project.name}
              </PaletteItem>
            ))}
          </Command.Group>

          <Command.Group heading="Actions" className={`mt-2 ${GROUP_CLASS}`}>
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
            {siteConfig.hasResumePdf && (
              <PaletteItem onSelect={() => jump("contact")} icon={<FileText size={14} />}>
                Résumé (in Contact)
              </PaletteItem>
            )}
            <PaletteItem
              onSelect={() => {
                toggleTheme();
                closeAndRestore();
              }}
              icon={theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
              hint={theme === "dark" ? "Currently dark" : "Currently light"}
            >
              Switch to {theme === "dark" ? "light" : "dark"} mode
            </PaletteItem>
            <PaletteItem
              onSelect={() => {
                toggleMotion();
                closeAndRestore();
              }}
              icon={<Sparkles size={14} />}
              hint={reducedMotion ? "Currently off" : "Currently on"}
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
  children: ReactNode;
  icon: ReactNode;
  hint?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-paper cursor-pointer aria-selected:bg-orange aria-selected:text-cocoa transition-colors"
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="shrink-0">{icon}</span>
        <span className="truncate">{children}</span>
      </span>
      {hint && <span className="font-mono text-[10px] shrink-0 opacity-80">{hint}</span>}
    </Command.Item>
  );
}
