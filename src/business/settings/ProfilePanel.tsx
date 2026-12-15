import { Box, Button, chakra, Flex, Grid, Image, Spinner, Stack, Text } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PencilIcon, ProfileCircleIcon } from "../components/icons";
import { LabeledInput } from "../components/LabeledField";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { toaster } from "../components/toaster";
import { useT } from "../i18n/LocaleContext";
import { apiErrorMessage } from "../api/errorMessage";
import { Panel } from "./Panel";
import { useObjectUrl } from "../shared/useObjectUrl";
import { useDeleteAccount, useDeleteProfilePhoto, useProfile, useProfilePhoto, useUpdateProfile, useUploadProfilePhoto } from "./queries";
import { profileSchema, TIN_LENGTH, type ProfileValues } from "./schemas";
import type { Profile } from "./types";

/** Blue rosette with a tick on the photo of a verified company. */
const VerifiedBadge = ({ label }: { label: string }) => (
  <Box position="absolute" top="-2px" right="-4px" title={label} role="img" aria-label={label}>
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#1D9BF0"
        d="M12 1.5l2.4 1.8 3-.3 1.2 2.8 2.8 1.2-.3 3 1.8 2.4-1.8 2.4.3 3-2.8 1.2-1.2 2.8-3-.3L12 22.5l-2.4-1.8-3 .3-1.2-2.8-2.8-1.2.3-3L1.1 12l1.8-2.4-.3-3 2.8-1.2 1.2-2.8 3 .3z"
      />
      <path d="M8 12.2l2.7 2.7L16.3 9.3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Box>
);

function ProfileForm({ profile, onDeleted }: { profile: Profile; onDeleted: () => void }) {
  const t = useT();
  const update = useUpdateProfile();
  const remove = useDeleteAccount();
  const savedPhoto = useProfilePhoto();
  const savedPhotoUrl = useObjectUrl(savedPhoto.data);
  const uploadPhoto = useUploadProfilePhoto();
  const removePhoto = useDeleteProfilePhoto();
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { companyName: profile.companyName, tin: profile.tin, email: profile.email },
    reValidateMode: "onChange",
  });
  const { errors, isDirty, isSubmitting } = form.formState;

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  const pickPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toaster.create({ title: t("Choose an image file for the photo."), type: "error" });
      return;
    }
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const submit = form.handleSubmit(async (values) => {
    const parsed = profileSchema.parse(values);
    try {
      if (photo) {
        await uploadPhoto.mutateAsync(photo.file);
        setPhoto(null);
      }
      if (isDirty) {
        const result = await update.mutateAsync(parsed);
        if (!result.ok) {
          if (result.field) form.setError(result.field, { message: result.error }, { shouldFocus: true });
          else toaster.create({ title: t(result.error), type: "error" });
          return;
        }
        form.reset({ companyName: result.profile.companyName, tin: result.profile.tin, email: result.profile.email });
      }
      toaster.create({ title: t("Your profile was saved."), type: "success" });
    } catch (error) {
      toaster.create({ title: t(apiErrorMessage(error)), type: "error" });
    }
  });

  const deleteAccount = () =>
    remove.mutate(undefined, {
      onSuccess: onDeleted,
      onError: () => toaster.create({ title: t("Something went wrong. Please try again."), type: "error" }),
    });

  const message = (key: keyof ProfileValues) => (errors[key]?.message ? t(errors[key]!.message!) : undefined);
  const avatarUrl = photo?.url ?? savedPhotoUrl;

  const deletePhoto = () =>
    removePhoto.mutate(undefined, {
      onSuccess: () => toaster.create({ title: t("The photo was removed."), type: "success" }),
      onError: (error) => toaster.create({ title: t(apiErrorMessage(error)), type: "error" }),
    });

  return (
    <Panel>
      <chakra.form onSubmit={submit} noValidate display="flex" flexDirection="column" gap="24px">
        <Flex justify="center">
          <Box position="relative" w="80px" h="80px">
            <Flex w="80px" h="80px" borderRadius="full" overflow="hidden" bg="surface.secondary" align="center" justify="center" color="fg.placeholder">
              {avatarUrl ? <Image src={avatarUrl} alt={t("Company photo")} w="full" h="full" objectFit="cover" /> : <ProfileCircleIcon size={40} />}
            </Flex>
            {profile.verified && <VerifiedBadge label={t("Verified")} />}
            <chakra.button
              type="button"
              onClick={() => fileInput.current?.click()}
              aria-label={t("Change photo")}
              position="absolute"
              right="-2px"
              bottom="-2px"
              w="28px"
              h="28px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              borderRadius="full"
              bg="surface.primary"
              color="fg.primary"
              cursor="pointer"
              boxShadow="0 1px 4px rgba(18,18,18,.12)"
              _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
            >
              <PencilIcon size={16} />
            </chakra.button>
            <input ref={fileInput} type="file" accept="image/*" hidden data-testid="photo-input" onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </Box>
        </Flex>
        {(photo || savedPhoto.data) && (
          <Flex justify="center" mt="-12px">
            <Button
              variant="ghost"
              size="xs"
              borderRadius="full"
              color="fg.secondary"
              textStyle="caption.regular"
              disabled={removePhoto.isPending || isSubmitting}
              onClick={() => {
                if (photo) {
                  setPhoto(null);
                  if (fileInput.current) fileInput.current.value = "";
                } else deletePhoto();
              }}
            >
              {photo ? t("Undo photo change") : t("Remove photo")}
            </Button>
          </Flex>
        )}

        <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }} columnGap="16px" rowGap="16px">
          <LabeledInput label={t("Company name")} placeholder={t("Enter company name")} autoComplete="organization" error={message("companyName")} {...form.register("companyName")} />
          <LabeledInput
            label={t("TIN")}
            placeholder={t("Enter TIN")}
            inputMode="numeric"
            maxLength={TIN_LENGTH}
            error={message("tin")}
            {...form.register("tin", { setValueAs: (v: string) => v.replace(/\D/g, "") })}
          />
          <LabeledInput label={t("Phone number")} value={profile.phone} disabled readOnly hint={t("Phone number cannot be changed")} />
          <LabeledInput label={t("Email")} type="email" autoComplete="email" error={message("email")} {...form.register("email")} />
        </Grid>

        <Flex justify="flex-end">
          <PrimaryButton type="submit" px="20px" disabled={(!isDirty && !photo) || isSubmitting} aria-busy={isSubmitting || undefined}>
            {isSubmitting ? <Spinner size="sm" /> : t("Save changes")}
          </PrimaryButton>
        </Flex>
      </chakra.form>

      <Flex pt="24px" borderTopWidth="1px" borderColor="border.secondary" justify="space-between" align="center" gap="16px" wrap="wrap">
        <Stack gap="4px">
          <Text textStyle="prM.regular" color="fg.primary">
            {t("Account deletion")}
          </Text>
          <Text textStyle="prS.regular" color="fg.secondary">
            {t("Permanently delete this account")}
          </Text>
        </Stack>
        <Button variant="ghost" h="44px" px="16px" borderRadius="full" color="fg.error" textStyle="prM.semibold" _hover={{ bg: "surface.secondary" }} onClick={() => setConfirmDelete(true)}>
          {t("Delete account")}
        </Button>
      </Flex>

      <ConfirmDialog
        open={confirmDelete}
        title={t("Delete account?")}
        description={t("Your company account, cars and service history will be permanently deleted.")}
        secondary={{ label: t("Cancel"), onClick: () => setConfirmDelete(false) }}
        primary={{ label: t("Yes, delete"), busy: remove.isPending, onClick: deleteAccount }}
        onDismiss={() => setConfirmDelete(false)}
      />
    </Panel>
  );
}

/** Settings › Profile: photo, company name, TIN, phone (read-only), email, and deleting the account. */
export function ProfilePanel({ onDeleted }: { onDeleted: () => void }) {
  const t = useT();
  const profile = useProfile();
  if (profile.isPending)
    return (
      <Panel>
        <Flex justify="center" py="64px">
          <Spinner size="lg" color="fg.secondary" aria-label={t("Loading your profile")} />
        </Flex>
      </Panel>
    );
  if (profile.isError)
    return (
      <Panel>
        <Stack align="center" gap="12px" py="64px" role="alert" textAlign="center">
          <Text textStyle="prM.regular" color="fg.secondary">
            {t("We couldn't load your profile.")}
          </Text>
          <SecondaryButton onClick={() => profile.refetch()}>{t("Try again")}</SecondaryButton>
        </Stack>
      </Panel>
    );
  return <ProfileForm profile={profile.data} onDeleted={onDeleted} />;
}
