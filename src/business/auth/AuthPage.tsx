import { Box, chakra, Flex, Image } from "@chakra-ui/react";
import photo from "../../assets/business-auth.webp";
import { BusinessLogo } from "../components/BusinessLogo";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { Sponsors } from "./Sponsors";
import { DoneStep } from "./steps/DoneStep";
import { ForgotStep } from "./steps/ForgotStep";
import { PasswordStep } from "./steps/PasswordStep";
import { SignupPhoneStep } from "./steps/SignupPhoneStep";
import { TabsStep } from "./steps/TabsStep";
import { VerifyStep } from "./steps/VerifyStep";
import { useAuthFlow, type AuthFlow, type AuthTab } from "./useAuthFlow";

function CurrentStep({ flow }: { flow: AuthFlow }) {
  switch (flow.step) {
    case "login":
    case "signup":
      return <TabsStep flow={flow} tab={flow.step} />;
    case "signupPhone":
      return <SignupPhoneStep flow={flow} />;
    case "forgot":
      return <ForgotStep flow={flow} />;
    case "verify":
    case "restricted":
      return <VerifyStep flow={flow} />;
    case "newPassword":
    case "createPassword":
      return <PasswordStep flow={flow} />;
    case "done":
      return <DoneStep flow={flow} />;
  }
}

/** /business/login/ and /business/signup/: the form card with the photo on the right, and the sponsors below. */
export function AuthPage({ initialTab }: { initialTab: AuthTab }) {
  const flow = useAuthFlow(initialTab);
  const stepKey = flow.step === "login" || flow.step === "signup" ? "tabs" : flow.step;

  return (
    <Flex minH="100vh" direction="column" bg="bg.page" color="fg.primary">
      <Flex as="header" align="center" justify="space-between" gap="16px" maxW="1360px" w="full" mx="auto" px={{ base: "20px", md: "40px" }} py={{ base: "20px", md: "16px" }}>
        <BusinessLogo />
        <LanguageSwitch />
      </Flex>
      <Flex as="main" flex="1" direction="column" gap={{ base: "24px", md: "16px" }} align="center" justify={{ base: "flex-start", md: "center" }} px={{ base: "16px", md: "24px" }} pt={{ base: "8px", md: "0" }} pb={{ base: "40px", md: "24px" }}>
        <Flex
          position="relative"
          gap="24px"
          w="full"
          maxW="812px"
          p={{ base: "8px", md: "20px" }}
          bg="surface.primary"
          borderRadius="28px"
          boxShadow="0 30px 60px -40px rgba(0,0,0,.25)"
        >
          <chakra.form
            onSubmit={flow.submit}
            noValidate
            flex="1"
            display="flex"
            flexDirection="column"
            px={{ base: "20px", md: "28px" }}
            pt={{ base: "40px", md: "32px" }}
            pb={{ base: "20px", md: "24px" }}
            // shorter on low screens, so the card and the sponsors fit without scrolling (Figma: 1440×1024 shows both)
            minH={{ base: 0, md: "min(520px, calc(100dvh - 300px))" }}
          >
            <Flex key={stepKey} flex="1" direction="column" animation="fade-in 0.35s cubic-bezier(.2,.8,.2,1)">
              <CurrentStep flow={flow} />
            </Flex>
          </chakra.form>
          <Box display={{ base: "none", md: "block" }} position="relative" w="346px" flexShrink={0} borderRadius="20px" overflow="hidden" bg="#e4e3e5">
            {/* absolute, so the photo follows the form's height instead of setting it */}
            <Image src={photo} alt="" position="absolute" inset="0" w="full" h="full" objectFit="cover" />
          </Box>
        </Flex>
        <Sponsors />
      </Flex>
    </Flex>
  );
}
