import { Box, Checkbox, Flex, Link, SegmentGroup, Stack } from "@chakra-ui/react";
import { useT } from "../../i18n/LocaleContext";
import { privacyPath, termsPath } from "../../paths";
import { formatMmSs } from "../../shared/useCountdown";
import { FormError, Note, PasswordField, PhoneField, StepTitle, SubmitButton, TextButton } from "../parts";
import type { AuthFlow, AuthTab } from "../useAuthFlow";
import { CompanyFields } from "./CompanyFields";

/** Log in / Sign up with the switch between them. */
export function TabsStep({ flow, tab }: { flow: AuthFlow; tab: AuthTab }) {
  const t = useT();
  const login = tab === "login";
  return (
    <>
      <Box minH="118px" key={`title-${tab}`} animation="fade-in 0.35s">
        <StepTitle
          title={login ? t("Welcome back") : t("Create your business account")}
          subtitle={login ? t("Log in to your business account with your mobile number and password") : t("Enter your TIN to identify your business")}
        />
      </Box>
      <SegmentGroup.Root
        value={tab}
        onValueChange={(e) => e.value && flow.switchTab(e.value as AuthTab)}
        aria-label={t("Log in or sign up")}
        w="full"
        mb="20px"
        p="4px"
        h="auto"
        bg="surface.field"
        borderRadius="full"
        boxShadow="none"
        css={{ "--segment-indicator-bg": "white", "--segment-indicator-shadow": "0 1px 3px rgba(0,0,0,.08)" }}
      >
        <SegmentGroup.Indicator borderRadius="full" />
        {(["login", "signup"] as const).map((value) => (
          <SegmentGroup.Item
            key={value}
            value={value}
            flex="1"
            justifyContent="center"
            py="10px"
            borderRadius="full"
            fontSize="14px"
            fontWeight="500"
            color={tab === value ? "fg.primary" : "fg.secondary"}
            cursor="pointer"
            css={{ "&::before": { display: "none" } }}
          >
            <SegmentGroup.ItemText>{value === "login" ? t("Log In") : t("Sign Up")}</SegmentGroup.ItemText>
            <SegmentGroup.ItemHiddenInput />
          </SegmentGroup.Item>
        ))}
      </SegmentGroup.Root>
      <Stack gap="0" key={`body-${tab}`} animation="fade-in 0.35s">
        <Stack gap="14px">
          {login ? <PhoneField autoFocus value={flow.phone} onChange={flow.setPhone} error={flow.fieldError("phone")} /> : <CompanyFields flow={flow} />}
          {login && (
            <PasswordField
              label={t("Enter your password")}
              autoComplete="current-password"
              value={flow.password}
              onChange={flow.setPassword}
              error={flow.fieldError("password")}
            />
          )}
        </Stack>
        {login ? (
          <Flex justify="flex-end" mt="16px">
            <TextButton fontSize="13px" onClick={flow.goToForgot}>
              {t("Forgot password?")}
            </TextButton>
          </Flex>
        ) : (
          <Checkbox.Root checked={flow.agreed} onCheckedChange={(e) => flow.setAgreed(e.checked === true)} mt="16px" gap="10px" alignItems="center" cursor="pointer">
            <Checkbox.HiddenInput />
            <Checkbox.Control borderColor="border.primary" _checked={{ bg: "action.primary", borderColor: "action.primary" }} />
            <Checkbox.Label fontSize="13px" color="fg.secondary" fontWeight="400">
              {t("I agree to the")}{" "}
              <Link href={termsPath} target="_blank" rel="noopener" color="fg.primary" textUnderlineOffset="3px" textDecoration="underline">
                {t("Terms of Service")}
              </Link>{" "}
              {t("and")}{" "}
              <Link href={privacyPath} target="_blank" rel="noopener" color="fg.primary" textUnderlineOffset="3px" textDecoration="underline">
                {t("Privacy Policy")}
              </Link>
            </Checkbox.Label>
          </Checkbox.Root>
        )}
        {login && flow.loginLockLeft > 0 ? (
          <Note>
            {t("Your account is temporarily locked. Try again in")} <strong>{formatMmSs(flow.loginLockLeft)}</strong>
          </Note>
        ) : (
          <FormError message={flow.formError} />
        )}
        <SubmitButton busy={flow.busy || (!login && flow.lookingUpTaxpayer)} disabled={login && flow.loginLockLeft > 0}>
          {login ? t("Log in") : t("Continue")}
        </SubmitButton>
      </Stack>
    </>
  );
}
