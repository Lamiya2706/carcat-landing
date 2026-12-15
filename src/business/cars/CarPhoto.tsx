import { Box, Image, type ImageProps } from "@chakra-ui/react";
import { useEffect } from "react";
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
 * The car's AI photo from the backend; while one is being made, the dot animation (and a look for it every
 * 10 seconds); else its bundled picture; else a car icon.
 */
export function CarPhoto({ vehicle, iconSize, loaderSize = iconSize * 1.4, ...image }: Props) {
  const t = useT();
  const pending = usePhotoPending(vehicle.id);
  const photo = useCarPhoto(vehicle.id, pending);
  const url = useObjectUrl(photo.data);

  useEffect(() => {
    if (pending && photo.data) clearPhotoRequest(vehicle.id);
  }, [pending, photo.data, vehicle.id]);

  const src = url ?? vehicle.imageUrl;
  if (src) return <Image src={src} objectFit="contain" {...image} />;
  if (pending) return <PhotoLoader size={loaderSize} label={t("Your photo is being prepared")} />;
  return (
    <Box color="fg.placeholder">
      <CarIcon size={iconSize} />
    </Box>
  );
}
