import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { MotionProvider } from "./context/MotionContext";
import { ThemeProvider } from "./context/ThemeContext";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

function HashRedirect({ target }: { target: string }) {
  useEffect(() => {
    window.location.replace(`/${target}`);
  }, [target]);
  return <Navigate to={`/${target}`} replace />;
}

function WorkHashRedirect() {
  const { slug } = useParams();
  const target = slug ? `#work-${slug}` : "#work";
  useEffect(() => {
    window.location.replace(`/${target}`);
  }, [target]);
  return <Navigate to={`/${target}`} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionProvider>
        <BrowserRouter>
          <Shell>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/info" element={<HashRedirect target="#about" />} />
              <Route path="/work/:slug" element={<WorkHashRedirect />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Shell>
        </BrowserRouter>
      </MotionProvider>
    </ThemeProvider>
  );
}
