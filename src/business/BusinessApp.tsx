import "@fontsource-variable/dm-sans";
import { ChakraProvider } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { AuthPage } from "./auth/AuthPage";
import { AddVehiclePage } from "./cars/add/AddVehiclePage";
import { VehicleDetailsPage } from "./cars/details/VehicleDetailsPage";
import { MyCarsPage } from "./cars/MyCarsPage";
import { Toaster } from "./components/toaster";
import { LocaleProvider } from "./i18n/LocaleContext";
import { businessPath, type BusinessView } from "./paths";
import { readSession } from "./session/session";
import { businessSystem } from "./theme/system";

/** Signed-in pages send people without a session to the login page. */
function RequireSession({ children }: { children: React.ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (readSession()) setAllowed(true);
    else location.replace(businessPath("login"));
  }, []);
  return allowed ? <>{children}</> : null;
}

function SignedInPage({ view }: { view: BusinessView }) {
  if (view === "addCar") return <AddVehiclePage />;
  if (view === "carDetails") return <VehicleDetailsPage />;
  return <MyCarsPage />;
}

/** Entry of the CarCat Business panel: theme, language and the page for the current URL. */
export default function BusinessApp({ view }: { view: BusinessView }) {
  return (
    <ChakraProvider value={businessSystem}>
      <LocaleProvider>
        {view === "login" || view === "signup" ? (
          <AuthPage key={view} initialTab={view} />
        ) : (
          <RequireSession>
            <SignedInPage view={view} />
          </RequireSession>
        )}
        <Toaster />
      </LocaleProvider>
    </ChakraProvider>
  );
}
