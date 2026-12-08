import { Image, Link } from "@chakra-ui/react";
import logo from "../../assets/carcat-business-logo.svg";
import { siteHome } from "../paths";

/** "CARCAT · BUSINESS" logo, linking back to the CarCat site. */
export function BusinessLogo() {
  return (
    <Link href={siteHome} aria-label="CarCat home" display="flex" flexShrink={0}>
      <Image src={logo} alt="CarCat Business" width="132px" height="32px" />
    </Link>
  );
}
