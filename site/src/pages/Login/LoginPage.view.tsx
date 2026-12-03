import { useState } from "react";
import { Button, Callout, Card, Flex, Heading, IconButton, Text, TextField } from "@radix-ui/themes";
import { AnimatePresence, motion } from "framer-motion";
import { PageTransition } from "../../components/PageTransition";
import { ThemeToggle } from "../../components/ThemeToggle";
import { LanguageToggle } from "../../components/LanguageToggle";
import { Icon } from "@iconify/react/offline";
import logo from "../../assets/logo.webp";
import { useTranslation } from "react-i18next";

interface LoginViewProps {
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  loading: boolean;
  error: string;
  handleSubmit: (e: React.FormEvent) => void;
}

export function LoginView({
  email,
  setEmail,
  password,
  setPassword,
  loading,
  error,
  handleSubmit,
}: LoginViewProps) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <PageTransition>
      <Flex
        align="center"
        justify="center"
        className="auth-page relative min-h-screen px-4 py-12"
      >
        <Flex gap="2" className="absolute top-4 right-4">
          <ThemeToggle />
          <LanguageToggle />
        </Flex>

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

              {/* Email Field */}
              <Flex direction="column" gap="1">
                <Text as="label" size="2" weight="medium">
                  {t("auth.email")}
                </Text>
                <TextField.Root
                  size="3"
                  placeholder={t("auth.enterEmail")}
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
                  {t("auth.password")}
                </Text>
                <TextField.Root
                  size="3"
                  placeholder={t("auth.enterPassword")}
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
                        field: t("auth.password"),
                      })}
                      aria-pressed={showPassword}
                    >
                      <Icon icon={showPassword ? "lucide:eye-off" : "lucide:eye"} width="15" height="15" />
                    </IconButton>
                  </TextField.Slot>
                </TextField.Root>
              </Flex>

              {/* Submit Button */}
              <Button size="3" type="submit" disabled={loading} className="!w-full cursor-pointer mt-1">
                {loading && <Icon icon="lucide:loader" className="animate-spin" width="16" height="16" />}
                {loading ? t("auth.signingIn") : t("auth.signIn")}
              </Button>
            </Flex>
          </form>
        </Card>
      </Flex>
    </PageTransition>
  );
}
