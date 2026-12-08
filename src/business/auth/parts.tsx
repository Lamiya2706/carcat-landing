import { chakra, Heading, Text, type HTMLChakraProps } from "@chakra-ui/react";
import { useState, type ReactNode } from "react";
import { FieldIconButton, TextField } from "../components/TextField";
import { ChevronLeftIcon, EyeIcon, EyeOffIcon } from "../components/icons";
import { PrimaryButton } from "../components/PrimaryButton";
import { useT } from "../i18n/LocaleContext";
import { COUNTRY_CODE, formatPhone, normalizePhone } from "../shared/phone";

/** Building blocks shared by the sign-in steps. */

export function StepTitle({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <>
      <Heading as="h1" fontSize={{ base: "26px", md: "30px" }} lineHeight="1.15" letterSpacing="-0.02em" fontWeight="700" mb="8px">
        {title}
      </Heading>
      <Text mb="24px" color="fg.secondary" fontSize="15px" lineHeight="1.45">
        {subtitle}
      </Text>
    </>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  const t = useT();
  return (
    <chakra.button
      type="button"
      onClick={onClick}
      display="inline-flex"
      alignItems="center"
      gap="6px"
      alignSelf="flex-start"
      mb="28px"
      fontSize="15px"
      fontWeight="500"
      color="fg.primary"
      cursor="pointer"
    >
      <ChevronLeftIcon size={16} strokeWidth={2} />
      {t("Back")}
    </chakra.button>
  );
}

export function SubmitButton({ busy, disabled, children }: { busy: boolean; disabled?: boolean; children: ReactNode }) {
  const t = useT();
  return (
    <PrimaryButton type="submit" mt="24px" h="54px" w="full" disabled={busy || disabled}>
      {busy ? t("Please wait…") : children}
    </PrimaryButton>
  );
}

/** Underlined inline text button ("Forgot password?", "Log In", "Resend code"). */
export const TextButton = (props: HTMLChakraProps<"button">) => (
  <chakra.button
    type="button"
    p={0}
    fontWeight="600"
    color="fg.primary"
    textDecoration="underline"
    textUnderlineOffset="3px"
    cursor="pointer"
    _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
    {...props}
  />
);

export function FormError({ message }: { message: string }) {
  return message ? (
    <Text role="alert" mt="14px" color="fg.danger" fontSize="13px">
      {message}
    </Text>
  ) : null;
}

export function Note({ children, align = "center" }: { children: ReactNode; align?: "center" | "left" }) {
  return (
    <Text mt="14px" textAlign={align} fontSize="13px" color="fg.secondary" css={{ "& strong": { color: "fg.primary" } }}>
      {children}
    </Text>
  );
}

type PhoneProps = { value: string; onChange: (digits: string) => void; error?: string; autoFocus?: boolean };

/** Mobile number field: +994 prefix, digits grouped "70 549 55 89". */
export function PhoneField({ value, onChange, error, autoFocus }: PhoneProps) {
  const t = useT();
  return (
    <TextField
      autoFocus={autoFocus}
      label={t("Mobile number")}
      prefix={COUNTRY_CODE}
      placeholder="XX XXX XX XX"
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      clearable
      clearLabel={t("Clear")}
      error={error}
      value={formatPhone(value)}
      onChange={(text) => onChange(normalizePhone(text))}
    />
  );
}

type PasswordProps = { label: string; value: string; onChange: (value: string) => void; error?: string; autoComplete: string; autoFocus?: boolean };

/** Password field with a show/hide toggle once something is typed. */
export function PasswordField({ label, value, onChange, error, autoComplete, autoFocus }: PasswordProps) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      autoFocus={autoFocus}
      label={label}
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      error={error}
      value={value}
      onChange={onChange}
      end={
        value ? (
          <FieldIconButton label={t(visible ? "Hide password" : "Show password")} pressed={visible} onClick={() => setVisible((v) => !v)}>
            {visible ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
          </FieldIconButton>
        ) : null
      }
    />
  );
}
