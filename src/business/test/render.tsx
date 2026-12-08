import { ChakraProvider } from "@chakra-ui/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { LocaleProvider } from "../i18n/LocaleContext";
import { createQueryClient } from "../shared/queryClient";
import { businessSystem } from "../theme/system";

/** Renders inside the same providers as the business panel, with a fresh query cache per test. */
export function renderBusiness(ui: ReactElement, options?: RenderOptions) {
  const client = createQueryClient();
  client.setDefaultOptions({ queries: { retry: false, staleTime: 0 }, mutations: { retry: false } });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <ChakraProvider value={businessSystem}>
        <LocaleProvider>{children}</LocaleProvider>
      </ChakraProvider>
    </QueryClientProvider>
  );
  return { client, ...render(ui, { wrapper: Wrapper, ...options }) };
}
