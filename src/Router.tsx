import App from "./App";
import NewsPage, { NewsIndex } from "./NewsPage";
import LegalPage from "./LegalPage";
import BusinessAuth from "./business/BusinessAuth";
import type { Route } from "./news";

export default function Router({ route }: { route: Route }) {
  switch (route.page) {
    case "news":
      return <NewsPage slug={route.slug} />;
    case "newsIndex":
      return <NewsIndex />;
    case "legal":
      return <LegalPage doc={route.doc} />;
    case "business":
      return <BusinessAuth key={route.tab} tab={route.tab} />;
    default:
      return <App />;
  }
}
