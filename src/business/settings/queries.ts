import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profilePhotoService } from "./profilePhotoService";
import { settingsService } from "./settingsService";
import type { Feedback, ProfileChanges, SupportRequest } from "./types";

export const settingsKeys = { profile: ["settings", "profile"] as const, photo: ["settings", "photo"] as const };

export const useProfile = () => useQuery({ queryKey: settingsKeys.profile, queryFn: () => settingsService.getProfile() });

export function useUpdateProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: ProfileChanges) => settingsService.updateProfile(changes),
    onSuccess: (result) => {
      if (result.ok) client.setQueryData(settingsKeys.profile, result.profile);
    },
  });
}

export const useDeleteAccount = () => useMutation({ mutationFn: () => settingsService.deleteAccount() });
export const useSendFeedback = () => useMutation({ mutationFn: (feedback: Feedback) => settingsService.sendFeedback(feedback) });
export const useSendSupportRequest = () => useMutation({ mutationFn: (request: SupportRequest) => settingsService.sendSupportRequest(request) });

export const useUploadAttachment = () =>
  useMutation({ mutationFn: ({ file, onProgress }: { file: File; onProgress: (fraction: number) => void }) => settingsService.uploadAttachment(file, onProgress) });

/** The company's profile photo as a Blob, or null. Also shown in the header. */
export const useProfilePhoto = () => useQuery({ queryKey: settingsKeys.photo, queryFn: () => profilePhotoService.get(), staleTime: 5 * 60_000 });

export function useUploadProfilePhoto() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (file: File) => profilePhotoService.upload(file), onSuccess: (_, file) => client.setQueryData(settingsKeys.photo, file) });
}

export function useDeleteProfilePhoto() {
  const client = useQueryClient();
  return useMutation({ mutationFn: () => profilePhotoService.remove(), onSuccess: () => client.setQueryData(settingsKeys.photo, null) });
}
