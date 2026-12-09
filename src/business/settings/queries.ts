import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsService } from "./settingsService";
import type { Feedback, ProfileChanges, SupportRequest } from "./types";

export const settingsKeys = { profile: ["settings", "profile"] as const };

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
