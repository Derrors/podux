import { useState } from "react";
import { Button, Callout, Card, Flex, Heading, IconButton, Text, TextField, Select } from "@radix-ui/themes";
import { AnimatePresence, motion } from "framer-motion";
import { PageTransition } from "../../components/PageTransition";
import { Loading } from "../../components/Loading";
import { ThemeToggle } from "../../components/ThemeToggle";
import { Icon } from "@iconify/react/offline";
import logo from "../../assets/logo.webp";
import { useTranslation } from "react-i18next";

interface SetupViewProps {
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  language: "en" | "zh";
  handleLanguageChange: (lang: "en" | "zh") => void;
  loading: boolean;
  error: string;
  handleSubmit: (e: React.FormEvent) => void;
  checking: boolean;
}

export function SetupView({
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  language,
  handleLanguageChange,
  loading,
  error,
  handleSubmit,
  checking,
}: SetupViewProps) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  if (checking) {
    return <Loading fullscreen />;
  }

  if (loading) {
    return <Loading fullscreen text={t("setup.initializing")} />;
  }

  return (
    <PageTransition>
      <Flex
        align="center"
        justify="center"
        className="auth-page relative min-h-screen px-4 py-12"
      >
        {/* Theme Toggle Button (language is selectable directly in the form) */}
        <Flex gap="2" className="absolute top-4 right-4">
          <ThemeToggle />
        </Flex>

        {/* Setup Card */}
        <Card size="4" className="auth-card">
          <form onSubmit={handleSubmit}>
            <Flex direction="column" gap="4">
              {/* Logo & Title */}
              <Flex direction="column" align="center" gap="2" mb="1">
                <Flex align="center" gap="3">
                  <img
                    src={logo}
                    alt={t("common.logoAlt")}
                    className="console-brand__logo h-12 w-12 object-contain"
                  />
                  <Heading size="6">Podux</Heading>
                </Flex>
                <Text size="2" color="gray" align="center">
                  {t("setup.title")}
                </Text>
              </Flex>

              {/* Error Message */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Callout.Root color="red" size="1" role="alert">
                      <Callout.Icon>
                        <Icon icon="lucide:alert-circle" width="16" height="16" />
                      </Callout.Icon>
                      <Callout.Text>{error}</Callout.Text>
                    </Callout.Root>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Language Selection */}
              <Flex direction="column" gap="1">
                <Text as="label" size="2" weight="medium">
                  {t("setup.language")}
                </Text>
                <Select.Root value={language} onValueChange={handleLanguageChange}>
                  <Select.Trigger className="w-full" />
                  <Select.Content>
                    <Select.Item value="en">{t("language.en")}</Select.Item>
                    <Select.Item value="zh">{t("language.zh")}</Select.Item>
                  </Select.Content>
                </Select.Root>
              </Flex>

              {/* Email Field */}
              <Flex direction="column" gap="1">
                <Text as="label" size="2" weight="medium">
                  {t("setup.adminEmail")}
                </Text>
                <TextField.Root
                  size="3"
                  placeholder={t("setup.enterAdminEmail")}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                >
                  <TextField.Slot>
                    <Icon icon="lucide:mail" width="16" height="16" />
                  </TextField.Slot>
                </TextField.Root>
              </Flex>

              {/* Password Field */}
              <Flex direction="column" gap="1">
                <Text as="label" size="2" weight="medium">
                  {t("setup.password")}
                </Text>
                <TextField.Root
                  size="3"
                  placeholder={t("setup.enterPassword")}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                >
                  <TextField.Slot>
                    <Icon icon="lucide:key-round" width="16" height="16" />
                  </TextField.Slot>
                  <TextField.Slot side="right">
                    <IconButton
                      type="button"
                      size="1"
                      variant="ghost"
                      color="gray"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={t(showPassword ? "common.hideValue" : "common.showValue", {
                        field: t("setup.password"),
                      })}
                      aria-pressed={showPassword}
                    >
                      <Icon icon={showPassword ? "lucide:eye-off" : "lucide:eye"} width="15" height="15" />
                    </IconButton>
                  </TextField.Slot>
                </TextField.Root>
              </Flex>

              {/* Confirm Password Field */}
              <Flex direction="column" gap="1">
                <Text as="label" size="2" weight="medium">
                  {t("setup.confirmPassword")}
                </Text>
                <TextField.Root
                  size="3"
                  placeholder={t("setup.enterPasswordAgain")}
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                >
                  <TextField.Slot>
                    <Icon icon="lucide:key-round" width="16" height="16" />
                  </TextField.Slot>
                  <TextField.Slot side="right">
                    <IconButton
                      type="button"
                      size="1"
                      variant="ghost"
                      color="gray"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={t(showConfirmPassword ? "common.hideValue" : "common.showValue", {
                        field: t("setup.confirmPassword"),
                      })}
                      aria-pressed={showConfirmPassword}
                    >
                      <Icon
                        icon={showConfirmPassword ? "lucide:eye-off" : "lucide:eye"}
                        width="15"
                        height="15"
                      />
                    </IconButton>
                  </TextField.Slot>
                </TextField.Root>
              </Flex>

              {/* Submit Button */}
              <Button size="3" type="submit" className="!w-full cursor-pointer mt-1">
                <Icon icon="lucide:check-circle" width="16" height="16" />
                {t("setup.complete")}
              </Button>
            </Flex>
          </form>
        </Card>
      </Flex>
    </PageTransition>
  );
}
