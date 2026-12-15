import { Image, Link } from "@chakra-ui/react";
import logo from "../../assets/carcat-business-logo.svg";
import { siteHome } from "../paths";

/** "CARCAT · BUSINESS" logo, linking back to the CarCat site; `markOnly` shows just the cat (folded sidebar). */
export function BusinessLogo({ markOnly = false }: { markOnly?: boolean }) {
  return (
    <Link href={siteHome} aria-label="CarCat home" display="flex" flexShrink={0}>
      <Image
        src={logo}
        alt="CarCat Business"
        width={markOnly ? "34px" : "132px"}
        height="32px"
        objectFit="cover"
        objectPosition="left center"
        transition="width 300ms cubic-bezier(.22,.9,.24,1)"
      />
    </Link>
  );
}
