import { chakra, Flex } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useController, useForm } from "react-hook-form";
import { LabeledTextarea } from "../components/LabeledField";
import { PrimaryButton } from "../components/PrimaryButton";
import { SelectField } from "../components/SelectField";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { AttachmentsField } from "./AttachmentsField";
import { Panel } from "./Panel";
import { useSendSupportRequest } from "./queries";
import { supportSchema, type SupportValues } from "./schemas";
import type { Attachment, SupportRequestType } from "./types";

/** Settings › Support: request type, what happened, and optional photos or videos (Figma: Describe the request). */
export function SupportPanel() {
  const t = useT();
  const send = useSendSupportRequest();
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const form = useForm<SupportValues>({ resolver: zodResolver(supportSchema), defaultValues: { type: "", detail: "" }, reValidateMode: "onChange" });
  const type = useController({ control: form.control, name: "type" });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      const { ticketId } = await send.mutateAsync({
        type: values.type as SupportRequestType,
        detail: values.detail.trim(),
        attachmentIds: attachments.map((a) => a.id),
      });
      form.reset();
      setAttachments([]);
      setFormKey((k) => k + 1);
      toaster.create({ title: t("Your request was sent."), description: `${t("Request number")}: ${ticketId}. ${t("We'll get back to you soon.")}`, type: "success" });
    } catch {
      toaster.create({ title: t("Something went wrong. Please try again."), type: "error" });
    }
  });

  return (
    <Panel title={t("Describe the request")} description={t("Provide details so we can help you better")} labelledBy="support-title">
      <chakra.form onSubmit={submit} noValidate display="flex" flexDirection="column" gap="20px">
        <SelectField
          ref={type.field.ref}
          label={t("Type")}
          variant="grey"
          value={type.field.value}
          onChange={type.field.onChange}
          options={[
            { value: "support", label: t("Support") },
            { value: "bug", label: t("Bug report") },
          ]}
          error={errors.type?.message ? t(errors.type.message) : undefined}
        />
        <LabeledTextarea
          label={t("Issue detail")}
          placeholder={t("Describe your request here...")}
          rows={5}
          error={errors.detail?.message ? t(errors.detail.message) : undefined}
          {...form.register("detail")}
        />
        <AttachmentsField key={formKey} onChange={setAttachments} onBusyChange={setUploading} />
        <Flex justify="flex-end">
          <PrimaryButton type="submit" px="20px" h="44px" disabled={isSubmitting || uploading} aria-busy={isSubmitting || undefined} title={uploading ? t("Wait for the upload to finish") : undefined}>
            {t("Submit")}
          </PrimaryButton>
        </Flex>
      </chakra.form>
    </Panel>
  );
}
