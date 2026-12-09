import { Box, chakra, Flex, Image, Stack, Text } from "@chakra-ui/react";
import { useRef, useState, type DragEvent } from "react";
import { ImageAddIcon, PencilIcon, TrashIcon } from "../components/icons";
import { useT } from "../i18n/LocaleContext";
import { describeFile } from "./format";
import { useUploadAttachment } from "./queries";
import { ACCEPT_ATTRIBUTE, attachmentProblem, MAX_ATTACHMENTS } from "./schemas";
import type { Attachment } from "./types";

type Item =
  | { key: string; status: "uploading"; name: string; progress: number }
  | { key: string; status: "done"; attachment: Attachment };

type Props = {
  /** Called with the ids of the uploaded files whenever the list changes. */
  onChange: (attachments: Attachment[]) => void;
  /** True while a file is still uploading, so the form can wait. */
  onBusyChange: (busy: boolean) => void;
};

const iconBox = { w: "40px", h: "40px", borderRadius: "10px", bg: "surface.secondary", align: "center", justify: "center", flexShrink: 0, color: "fg.primary" } as const;

/** "Upload media for reference": drop zone, upload progress and the uploaded files (Figma: Support). */
export function AttachmentsField({ onChange, onBusyChange }: Props) {
  const t = useT();
  const upload = useUploadAttachment();
  const picker = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  /** The uploaded file the next pick replaces (the pencil). */
  const replacing = useRef<string | null>(null);

  const commit = (next: Item[]) => {
    setItems(next);
    onChange(next.flatMap((i) => (i.status === "done" ? [i.attachment] : [])));
    onBusyChange(next.some((i) => i.status === "uploading"));
  };

  // items change from async uploads, so updates go through the latest list
  const latest = useRef(items);
  latest.current = items;
  const update = (fn: (list: Item[]) => Item[]) => commit(fn(latest.current));

  const add = (files: File[]) => {
    setError(null);
    const replaceKey = replacing.current;
    replacing.current = null;
    const room = MAX_ATTACHMENTS - latest.current.length + (replaceKey ? 1 : 0);
    if (files.length > room) setError(t("You can attach up to 5 files."));
    for (const file of files.slice(0, Math.max(0, room))) {
      const problem = attachmentProblem(file);
      if (problem) {
        setError(`${file.name}: ${t(problem)}`);
        continue;
      }
      const key = `${Date.now()}-${Math.random()}`;
      const uploading: Item = { key, status: "uploading", name: file.name, progress: 0 };
      update((list) => (replaceKey ? list.map((i) => (i.key === replaceKey ? uploading : i)) : [...list, uploading]));
      upload
        .mutateAsync({ file, onProgress: (p) => update((list) => list.map((i) => (i.key === key && i.status === "uploading" ? { ...i, progress: p } : i))) })
        .then((attachment) => update((list) => list.map((i) => (i.key === key ? { key, status: "done", attachment } : i))))
        .catch(() => {
          update((list) => list.filter((i) => i.key !== key));
          setError(`${file.name}: ${t("The upload failed. Please try again.")}`);
        });
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    add(Array.from(e.dataTransfer.files));
  };

  const full = items.length >= MAX_ATTACHMENTS;

  return (
    <Stack gap="8px">
      <Text id="attachments-label" textStyle="prS.semibold" color="fg.primary">
        {t("Upload media for reference")}{" "}
        <Text as="span" textStyle="prS.regular" color="fg.secondary">
          ({t("optional")})
        </Text>
      </Text>

      {!full && (
        <chakra.button
          type="button"
          aria-describedby="attachments-label"
          onClick={() => {
            replacing.current = null;
            picker.current?.click();
          }}
          onDragOver={(e: DragEvent) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          display="flex"
          alignItems="center"
          gap="12px"
          w="full"
          p="12px"
          borderRadius="16px"
          borderWidth="1px"
          borderStyle="dashed"
          borderColor={dragging ? "fg.primary" : "border.primary"}
          bg={dragging ? "surface.secondary" : "surface.primary"}
          textAlign="start"
          cursor="pointer"
          _hover={{ bg: "surface.secondary" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "fg.primary", outlineOffset: "2px" }}
        >
          <Flex {...iconBox}>
            <ImageAddIcon size={20} />
          </Flex>
          <Stack gap="2px">
            <Text textStyle="prS.medium" color="fg.primary">
              {t("Add or drop")}
            </Text>
            <Text textStyle="caption.regular" color="fg.secondary">
              {t("JPG, PNG, JPEG or MP4 · Max 10 MB")}
            </Text>
          </Stack>
        </chakra.button>
      )}
      <input
        ref={picker}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        multiple
        hidden
        data-testid="attachments-input"
        onChange={(e) => {
          add(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />

      {error && (
        <Text textStyle="prS.regular" color="fg.error" role="alert">
          {error}
        </Text>
      )}

      {items.map((item) =>
        item.status === "uploading" ? (
          <Stack key={item.key} gap="10px" p="12px" borderRadius="16px" borderWidth="1px" borderStyle="dashed" borderColor="border.primary" aria-busy="true">
            <Flex align="center" gap="12px">
              <Flex {...iconBox}>
                <ImageAddIcon size={20} />
              </Flex>
              <Stack gap="2px" minW={0}>
                <Text textStyle="prS.medium" color="fg.primary" truncate>
                  {item.name}
                </Text>
                <Text textStyle="caption.regular" color="fg.secondary">
                  {t("Uploading…")}
                </Text>
              </Stack>
            </Flex>
            <Flex align="center" gap="12px">
              <Box
                flex="1"
                h="4px"
                borderRadius="full"
                bg="border.secondary"
                overflow="hidden"
                role="progressbar"
                aria-label={`${t("Uploading")} ${item.name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(item.progress * 100)}
              >
                <Box h="full" w={`${item.progress * 100}%`} bg="fg.primary" borderRadius="full" transition="width .12s" />
              </Box>
              <Text textStyle="caption.regular" color="fg.secondary" w="36px" textAlign="end">
                {Math.round(item.progress * 100)}%
              </Text>
            </Flex>
          </Stack>
        ) : (
          <Flex key={item.key} align="center" gap="12px" p="12px" borderRadius="16px" borderWidth="1px" borderStyle="dashed" borderColor="border.primary">
            {item.attachment.previewUrl ? (
              <Image src={item.attachment.previewUrl} alt="" w="40px" h="40px" borderRadius="8px" objectFit="cover" flexShrink={0} />
            ) : (
              <Flex {...iconBox}>
                <ImageAddIcon size={20} />
              </Flex>
            )}
            <Stack gap="2px" flex="1" minW={0}>
              <Text textStyle="prS.medium" color="fg.primary" truncate>
                {item.attachment.name}
              </Text>
              <Text textStyle="caption.regular" color="fg.secondary">
                {describeFile(item.attachment.name, item.attachment.size)}
              </Text>
            </Stack>
            <chakra.button
              type="button"
              aria-label={`${t("Replace")} ${item.attachment.name}`}
              onClick={() => {
                replacing.current = item.key;
                picker.current?.click();
              }}
              p="6px"
              borderRadius="8px"
              color="fg.primary"
              cursor="pointer"
              _hover={{ bg: "surface.secondary" }}
            >
              <PencilIcon size={20} />
            </chakra.button>
            <chakra.button
              type="button"
              aria-label={`${t("Remove")} ${item.attachment.name}`}
              onClick={() => update((list) => list.filter((i) => i.key !== item.key))}
              p="6px"
              borderRadius="8px"
              color="fg.error"
              cursor="pointer"
              _hover={{ bg: "surface.secondary" }}
            >
              <TrashIcon size={20} />
            </chakra.button>
          </Flex>
        ),
      )}
    </Stack>
  );
}
