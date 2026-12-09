import { chakra, Flex, Stack, Text } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useController, useForm } from "react-hook-form";
import { StarIcon } from "../components/icons";
import { LabeledTextarea } from "../components/LabeledField";
import { PrimaryButton } from "../components/PrimaryButton";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { Panel } from "./Panel";
import { useSendFeedback } from "./queries";
import { feedbackSchema, type FeedbackValues } from "./schemas";
import type { Rating } from "./types";

/** Text under the stars for each rating (Figma: App feedback). */
export const RATING_LABELS: Record<Rating, { text: string; emoji: string }> = {
  1: { text: "Needs improvement", emoji: "😕" },
  2: { text: "Fair", emoji: "🙂" },
  3: { text: "Good", emoji: "👌" },
  4: { text: "Great!", emoji: "👍" },
  5: { text: "Excellent!", emoji: "😍" },
};

function Stars({ value, onChange, invalid }: { value: number; onChange: (rating: Rating) => void; invalid: boolean }) {
  const t = useT();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <Flex role="radiogroup" aria-label={t("How was your experience?")} aria-invalid={invalid || undefined} gap="8px" onMouseLeave={() => setHover(0)}>
      {([1, 2, 3, 4, 5] as Rating[]).map((n) => (
        <chakra.button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} — ${t(RATING_LABELS[n].text)}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          color={n <= shown ? "fg.primary" : "border.primary"}
          cursor="pointer"
          p="2px"
          borderRadius="8px"
          transition="transform .15s, color .15s"
          _hover={{ transform: "scale(1.08)" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary" }}
        >
          <StarIcon size={36} fill={n <= shown ? "currentColor" : "none"} />
        </chakra.button>
      ))}
    </Flex>
  );
}

/** Settings › App feedback: 1–5 stars and an optional comment. */
export function FeedbackPanel() {
  const t = useT();
  const send = useSendFeedback();
  const form = useForm<FeedbackValues>({ resolver: zodResolver(feedbackSchema), defaultValues: { rating: 0, comment: "" } });
  const rating = useController({ control: form.control, name: "rating" });
  const { errors, isSubmitting } = form.formState;
  const value = rating.field.value as number;

  const submit = form.handleSubmit(async (values) => {
    try {
      await send.mutateAsync({ rating: values.rating as Rating, comment: values.comment.trim() });
      form.reset();
      toaster.create({ title: t("Thank you for your feedback!"), description: t("It helps us make CarCat better."), type: "success" });
    } catch {
      toaster.create({ title: t("Something went wrong. Please try again."), type: "error" });
    }
  });

  return (
    <Panel title={t("App feedback")} description={t("Your opinion helps us make CarCat better")} labelledBy="feedback-title">
      <chakra.form onSubmit={submit} noValidate display="flex" flexDirection="column" gap="24px">
        <Stack align="center" gap="12px" bg="bg.page" borderRadius="16px" p="24px">
          <Text textStyle="prS.semibold" color="fg.primary">
            {t("How was your experience?")}
          </Text>
          <Stars value={value} onChange={(n) => rating.field.onChange(n)} invalid={Boolean(errors.rating)} />
          <Text textStyle="caption.regular" color={value ? "fg.primary" : errors.rating ? "fg.error" : "fg.secondary"} minH="16px" aria-live="polite">
            {value ? `${t(RATING_LABELS[value as Rating].text)} ${RATING_LABELS[value as Rating].emoji}` : errors.rating ? t(errors.rating.message ?? "") : " "}
          </Text>
        </Stack>
        <LabeledTextarea
          label={t("Give written feedback (optional)")}
          placeholder={t("Share your thoughts...")}
          error={errors.comment?.message ? t(errors.comment.message) : undefined}
          {...form.register("comment")}
        />
        <Flex justify="flex-end">
          <PrimaryButton type="submit" px="20px" h="44px" disabled={isSubmitting} aria-busy={isSubmitting || undefined}>
            {t("Submit")}
          </PrimaryButton>
        </Flex>
      </chakra.form>
    </Panel>
  );
}
