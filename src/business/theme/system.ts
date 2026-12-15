import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

/**
 * Chakra UI theme for CarCat Business, built from the Figma file "CarCat Business"
 * (semantic colours, light mode; text styles H1–H3, PR-M, Pr-S, Caption).
 * Use the semantic names (fg.primary, surface.secondary, ...) in components, never raw hex values.
 */
const config = defineConfig({
  globalCss: {
    "html, body": { bg: "bg.page", color: "fg.primary", fontFamily: "body" },
  },
  theme: {
    keyframes: {
      // TextField: only :-webkit-autofill starts the first one, which tells React the browser filled the field
      ccbAutofillOn: { from: { opacity: 1 }, to: { opacity: 1 } },
      ccbAutofillOff: { from: { opacity: 1 }, to: { opacity: 1 } },
    },
    tokens: {
      fonts: {
        heading: { value: '"DM Sans Variable", "DM Sans", Inter, system-ui, sans-serif' },
        body: { value: '"DM Sans Variable", "DM Sans", Inter, system-ui, sans-serif' },
      },
      colors: {
        ink: { value: "#121212" },
        grey: {
          25: { value: "#F7F7F7" },
          50: { value: "#F5F5F5" },
          75: { value: "#F3F3F3" },
          100: { value: "#EDEDED" },
          150: { value: "#ECECEC" },
          200: { value: "#D4D4D4" },
          250: { value: "#D1D1D1" },
          400: { value: "#B0B0B0" },
          500: { value: "#8A8A8A" },
          550: { value: "#848484" },
        },
        brandLime: { value: "#C6F24E" },
        danger: { value: "#F04438" },
        success: { value: "#16A34A" },
        warning: { value: "#BE6702" },
        error: { value: "#E53C3C" },
        dangerBadge: { value: "#E5383B" },
      },
      radii: {
        field: { value: "16px" },
        card: { value: "24px" },
      },
    },
    semanticTokens: {
      colors: {
        bg: { page: { value: "{colors.grey.25}" } },
        surface: {
          primary: { value: "#FFFFFF" },
          secondary: { value: "{colors.grey.25}" },
          field: { value: "{colors.grey.50}" },
          fieldHover: { value: "{colors.grey.150}" },
        },
        fg: {
          primary: { value: "{colors.ink}" },
          secondary: { value: "{colors.grey.550}" },
          placeholder: { value: "{colors.grey.400}" },
          label: { value: "{colors.grey.500}" },
          inverse: { value: "#FFFFFF" },
          danger: { value: "{colors.danger}" },
          success: { value: "{colors.success}" },
          warning: { value: "{colors.warning}" },
          error: { value: "{colors.error}" },
        },
        border: {
          primary: { value: "{colors.grey.250}" },
          secondary: { value: "{colors.grey.75}" },
          focus: { value: "{colors.grey.200}" },
        },
        action: {
          primary: { value: "{colors.ink}" },
          secondaryActive: { value: "{colors.grey.100}" },
        },
      },
    },
    textStyles: {
      h1: { value: { fontSize: "34px", lineHeight: "40px", fontWeight: "700" } },
      h2: { value: { fontSize: "30px", lineHeight: "36px", fontWeight: "700" } },
      h3: { value: { fontSize: "28px", lineHeight: "34px", fontWeight: "700" } },
      h4: { value: { fontSize: "24px", lineHeight: "32px", fontWeight: "700" } },
      h5: { value: { fontSize: "22px", lineHeight: "30px", fontWeight: "700" } },
      h6: { value: { fontSize: "20px", lineHeight: "28px", fontWeight: "700" } },
      "prM.regular": { value: { fontSize: "16px", lineHeight: "24px", fontWeight: "400" } },
      "prM.medium": { value: { fontSize: "16px", lineHeight: "24px", fontWeight: "500" } },
      "prM.semibold": { value: { fontSize: "16px", lineHeight: "24px", fontWeight: "600" } },
      "prS.regular": { value: { fontSize: "14px", lineHeight: "20px", fontWeight: "400" } },
      "prS.medium": { value: { fontSize: "14px", lineHeight: "20px", fontWeight: "500" } },
      "prS.semibold": { value: { fontSize: "14px", lineHeight: "20px", fontWeight: "600" } },
      "caption.regular": { value: { fontSize: "12px", lineHeight: "16px", fontWeight: "400" } },
      "caption.semibold": { value: { fontSize: "12px", lineHeight: "16px", fontWeight: "600" } },
      "caption.badge": { value: { fontSize: "10px", lineHeight: "12px", fontWeight: "600" } },
    },
  },
});

export const businessSystem = createSystem(defaultConfig, config);
