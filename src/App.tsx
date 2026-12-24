import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionProvider } from "./context/MotionContext";
import Shell from "./components/Shell";
import Home from "./pages/Home";

const Info = lazy(() => import("./pages/Info"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const Notes = lazy(() => import("./pages/Notes"));
const NoteDetail = lazy(() => import("./pages/NoteDetail"));
const Resume = lazy(() => import("./pages/Resume"));

function RouteFallback() {
  return (
    <div className="px-5 sm:px-10 pt-36 pb-20 max-w-5xl mx-auto font-mono text-xs text-paper-dim">
      Loading view...
    </div>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <BrowserRouter>
        <Shell>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/info" element={<Info />} />
              <Route path="/work/:slug" element={<ProjectDetail />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/notes/:slug" element={<NoteDetail />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Shell>
      </BrowserRouter>
    </MotionProvider>
  );
}
