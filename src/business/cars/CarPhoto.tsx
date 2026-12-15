import { Box, Image, type ImageProps } from "@chakra-ui/react";
import { CarIcon } from "../components/icons";
import { useObjectUrl } from "../shared/useObjectUrl";
import { useCarPhoto } from "./queries";
import type { Vehicle } from "./types";

type Props = Omit<ImageProps, "src"> & {
  vehicle: Pick<Vehicle, "id" | "imageUrl">;
  /** Size of the car icon shown when there is no photo. */
  iconSize: number;
  /** Fetch again every few seconds (a new photo is being made). */
  poll?: boolean;
};

/** The car's AI photo from the backend; else its bundled picture; else a car icon. */
export function CarPhoto({ vehicle, iconSize, poll, ...image }: Props) {
  const photo = useCarPhoto(vehicle.id, poll);
  const url = useObjectUrl(photo.data);
  const src = url ?? vehicle.imageUrl;
  if (!src) {
    return (
      <Box color="fg.placeholder">
        <CarIcon size={iconSize} />
      </Box>
    );
  }
  return <Image src={src} objectFit="contain" {...image} />;
}
