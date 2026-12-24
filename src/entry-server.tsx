import { renderToString } from "react-dom/server";
import { Navigate, Route, Routes, StaticRouter } from "react-router-dom";
import { MotionProvider } from "./context/MotionContext";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import Info from "./pages/Info";
import ProjectDetail from "./pages/ProjectDetail";
import Notes from "./pages/Notes";
import NoteDetail from "./pages/NoteDetail";
import Resume from "./pages/Resume";
import { getRouteMeta, type RouteMeta } from "./lib/seo";

export function render(url: string): { html: string; meta: RouteMeta } {
  const html = renderToString(
    <MotionProvider>
      <StaticRouter location={url}>
        <Shell>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/info" element={<Info />} />
            <Route path="/work/:slug" element={<ProjectDetail />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/notes/:slug" element={<NoteDetail />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Shell>
      </StaticRouter>
    </MotionProvider>
  );

  return {
    html,
    meta: getRouteMeta(url),
  };
}
