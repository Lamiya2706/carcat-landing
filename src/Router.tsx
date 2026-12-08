import { lazy, Suspense } from "react";
import App from "./App";
import NewsPage, { NewsIndex } from "./NewsPage";
import LegalPage from "./LegalPage";
import type { Route } from "./news";

// The business panel (Chakra UI) is a separate chunk, so the landing page does not download it.
const BusinessApp = lazy(() => import("./business/BusinessApp"));

export default function Router({ route }: { route: Route }) {
  switch (route.page) {
    case "news":
      return <NewsPage slug={route.slug} />;
    case "newsIndex":
      return <NewsIndex />;
    case "legal":
      return <LegalPage doc={route.doc} />;
    case "business":
      return (
        <Suspense fallback={null}>
          <BusinessApp view={route.view} />
        </Suspense>
      );
    default:
      return <App />;
  }
}
