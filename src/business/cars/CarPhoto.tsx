import { Box, Image, Skeleton, type ImageProps } from "@chakra-ui/react";
import { useState } from "react";
import { CarIcon } from "../components/icons";
import { useT } from "../i18n/LocaleContext";
import { useObjectUrl } from "../shared/useObjectUrl";
import { clearPhotoRequest, usePhotoPending } from "./photo/photoRequests";
import { PhotoLoader } from "./photo/PhotoLoader";
import { useCarPhoto } from "./queries";
import type { Vehicle } from "./types";

type Props = Omit<ImageProps, "src"> & {
  vehicle: Pick<Vehicle, "id" | "imageUrl">;
  /** Size of the car icon shown when there is no photo. */
  iconSize: number;
  /** Size of the "being prepared" animation. */
  loaderSize?: number;
};

/**
 * The car's AI photo from the backend; a skeleton while it is being fetched; while one is being made, the dot
 * animation (and a look for it every 5 seconds); else its bundled picture; else a car icon.
 * Its box sets the size: the skeleton fills it.
 */
export function CarPhoto({ vehicle, iconSize, loaderSize = iconSize * 1.4, ...image }: Props) {
  const t = useT();
  const pending = usePhotoPending(vehicle.id);
  // the address of a photo that failed to show; a new fetch gives a new address and another try
  const [broken, setBroken] = useState<string>();
  const photo = useCarPhoto(vehicle.id, pending || broken !== undefined);
  const url = useObjectUrl(photo.data);
  const shown = url && url !== broken ? url : undefined;

  const loaded = () => {
    setBroken(undefined);
    if (pending) clearPhotoRequest(vehicle.id);
  };

  if (shown) {
    return (
      <Image src={shown} objectFit="contain" {...image} onLoad={loaded} onError={() => setBroken(shown)} css={{ animation: "ccbPhotoIn .3s ease-out", "@keyframes ccbPhotoIn": { from: { opacity: 0 }, to: { opacity: 1 } } }} />
    );
  }
  // while the photo is being made, or one came back that doesn't open: keep the animation and keep looking
  if (photo.isPending && !pending) return <Skeleton position="absolute" inset={0} borderRadius="inherit" aria-label={t("Loading photo")} role="status" />;
  if (pending || broken !== undefined) {
    return <PhotoLoader size={loaderSize} label={t("Your photo is being prepared")} />;
  }
  if (vehicle.imageUrl) return <Image src={vehicle.imageUrl} objectFit="contain" {...image} />;
  return (
    <Box color="fg.placeholder">
      <CarIcon size={iconSize} />
    </Box>
  );
}
