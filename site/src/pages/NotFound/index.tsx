import { Box, Button, Flex, Heading, Text } from "@radix-ui/themes";
import { Icon } from "@iconify/react/offline";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      className="auth-page min-h-screen"
    >
      <Flex direction="column" align="center" gap="6" className="px-4 text-center">
        {/* 404 Illustration */}
        <Box className="relative">
          <Text
            size="9"
            weight="bold"
            aria-hidden="true"
            className="select-none"
            style={{
              fontSize: "10rem",
              lineHeight: 1,
              color: "var(--gray-6)",
            }}
          >
            404
          </Text>
          <Box className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Flex
              align="center"
              justify="center"
              className="h-24 w-24 animate-bounce rounded-full"
              style={{ backgroundColor: "var(--accent-a3)" }}
            >
              <Icon
                icon="lucide:frown"
                width="44"
                height="44"
                style={{ color: "var(--accent-11)" }}
              />
            </Flex>
          </Box>
        </Box>

        {/* Text Content */}
        <Flex direction="column" gap="2" align="center">
          <Heading size="6">{t("error.notFound")}</Heading>
          <Text color="gray" size="3" style={{ maxWidth: "400px" }}>
            {t("error.notFoundDesc")}
          </Text>
        </Flex>

        {/* Actions */}
        <Flex gap="3" mt="2" wrap="wrap" justify="center">
          <Button asChild size="3">
            <Link to="/dashboard">
              <Icon icon="lucide:home" width="16" height="16" />
              {t("error.goHome")}
            </Link>
          </Button>
          <Button size="3" variant="soft" color="gray" onClick={() => window.history.back()}>
            <Icon icon="lucide:arrow-left" width="16" height="16" />
            {t("common.goBack")}
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
