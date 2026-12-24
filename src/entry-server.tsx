import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { MotionProvider } from "./context/MotionContext";
import { ThemeProvider } from "./context/ThemeContext";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import { getHomeMeta, type RouteMeta } from "./lib/seo";

export function render(url: string): { html: string; meta: RouteMeta } {
  const html = renderToString(
    <ThemeProvider>
      <MotionProvider>
        <StaticRouter location={url}>
          <Shell>
            <Home />
          </Shell>
        </StaticRouter>
      </MotionProvider>
    </ThemeProvider>
  );

  return {
    html,
    meta: getHomeMeta(),
  };
}
