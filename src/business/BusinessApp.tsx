import "@fontsource-variable/dm-sans";
import { ChakraProvider } from "@chakra-ui/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AuthPage } from "./auth/AuthPage";
import { AddVehiclePage } from "./cars/add/AddVehiclePage";
import { VehicleDetailsPage } from "./cars/details/VehicleDetailsPage";
import { MyCarsPage } from "./cars/MyCarsPage";
import { DigitalHistoryPage } from "./history/DigitalHistoryPage";
import { MaintenancePage } from "./maintenance/MaintenancePage";
import { SettingsPage } from "./settings/SettingsPage";
import { Toaster } from "./components/toaster";
import { LocaleProvider } from "./i18n/LocaleContext";
import { businessPath, type BusinessView } from "./paths";
import { readSession } from "./session/session";
import { useSessionKeeper } from "./session/useSessionKeeper";
import { createQueryClient } from "./shared/queryClient";
import { businessSystem } from "./theme/system";

const queryClient = createQueryClient();

/** Signed-in pages send people without a session to the login page, and keep the access token fresh. */
function RequireSession({ children }: { children: React.ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  useSessionKeeper();
  useEffect(() => {
    if (readSession()) setAllowed(true);
    else location.replace(businessPath("login"));
  }, []);
  return allowed ? <>{children}</> : null;
}

/** Log in / Sign up skip straight to My Cars when this browser is already signed in. */
function RedirectIfSignedIn({ children }: { children: React.ReactNode }) {
  const [signedOut, setSignedOut] = useState(false);
  useEffect(() => {
    if (readSession()) location.replace(businessPath("cars"));
    else setSignedOut(true);
  }, []);
  return signedOut ? <>{children}</> : null;
}

function SignedInPage({ view }: { view: BusinessView }) {
  if (view === "addCar") return <AddVehiclePage />;
  if (view === "carDetails") return <VehicleDetailsPage />;
  if (view === "maintenance") return <MaintenancePage />;
  if (view === "history") return <DigitalHistoryPage />;
  if (view === "settings") return <SettingsPage />;
  return <MyCarsPage />;
}

/** Entry of the CarCat Business panel: theme, language and the page for the current URL. */
export default function BusinessApp({ view }: { view: BusinessView }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={businessSystem}>
        <LocaleProvider>
          {view === "login" || view === "signup" ? (
            <RedirectIfSignedIn>
              <AuthPage key={view} initialTab={view} />
            </RedirectIfSignedIn>
          ) : (
            <RequireSession>
              <SignedInPage view={view} />
            </RequireSession>
          )}
          <Toaster />
        </LocaleProvider>
      </ChakraProvider>
    </QueryClientProvider>
  );
}
