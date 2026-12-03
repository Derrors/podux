import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Card, Flex, Text } from "@radix-ui/themes";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/PageHeader";
import { Icon } from "@iconify/react/offline";
import { ProfileSettings } from "./ProfileSettings";
import { GeneralSettings } from "./GeneralSettings";
import { NotificationSettings } from "./NotificationSettings";
import { BackupSettings } from "./BackupSettings";
import { ApiKeySettings } from "./ApiKeySettings";
import "./SettingsPage.css";

export function SettingsView() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  // The URL is the single source of truth for the active tab.
  const activeTab = searchParams.get("tab") || "general";
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollCue = useCallback(() => {
    const el = sidebarRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
  }, []);

  useEffect(() => {
    const active = sidebarRef.current?.querySelector<HTMLElement>('[data-state="active"]');
    active?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    updateScrollCue();
  }, [activeTab, i18n.language, updateScrollCue]);

  useEffect(() => {
    const el = sidebarRef.current;
    if (!el) return;
    updateScrollCue();
    el.addEventListener("scroll", updateScrollCue, { passive: true });
    window.addEventListener("resize", updateScrollCue);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollCue) : null;
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", updateScrollCue);
      window.removeEventListener("resize", updateScrollCue);
      observer?.disconnect();
    };
  }, [updateScrollCue]);

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  return (
    <>
      <Box className="settings-container">
        {/* Header Section */}
        <Box mb="6">
          <PageHeader title={t("settings.title")} />
        </Box>

        {/* Main Interface */}
        <Card size="3" className="settings-card">
          <Flex className="settings-layout">
            {/* Modern Navigation Sidebar */}
            <Box
              className="settings-sidebar-wrap"
              data-can-scroll-right={canScrollRight ? "true" : undefined}
            >
              <Box ref={sidebarRef} className="settings-sidebar">
                <Flex direction="column" gap="2" className="settings-nav">
                <button
                  className="nav-item"
                  data-state={activeTab === "general" ? "active" : "inactive"}
                  aria-pressed={activeTab === "general"}
                  onClick={() => handleTabChange("general")}
                >
                  <Flex align="center" gap="3">
                    <Icon icon="lucide:settings" width="18" height="18" />
                    <Text size="2" weight="medium">
                      {t("settings.general")}
                    </Text>
                  </Flex>
                </button>
                <button
                  className="nav-item"
                  data-state={activeTab === "notifications" ? "active" : "inactive"}
                  aria-pressed={activeTab === "notifications"}
                  onClick={() => handleTabChange("notifications")}
                >
                  <Flex align="center" gap="3">
                    <Icon icon="lucide:bell" width="18" height="18" />
                    <Text size="2" weight="medium">
                      {t("notifications.tab")}
                    </Text>
                  </Flex>
                </button>
                <button
                  className="nav-item"
                  data-state={activeTab === "backups" ? "active" : "inactive"}
                  aria-pressed={activeTab === "backups"}
                  onClick={() => handleTabChange("backups")}
                >
                  <Flex align="center" gap="3">
                    <Icon icon="lucide:archive" width="18" height="18" />
                    <Text size="2" weight="medium">
                      {t("backup.tab")}
                    </Text>
                  </Flex>
                </button>
                <button
                  className="nav-item"
                  data-state={activeTab === "api" ? "active" : "inactive"}
                  aria-pressed={activeTab === "api"}
                  onClick={() => handleTabChange("api")}
                >
                  <Flex align="center" gap="3">
                    <Icon icon="lucide:key-round" width="18" height="18" />
                    <Text size="2" weight="medium">
                      {t("apiKeys.tab")}
                    </Text>
                  </Flex>
                </button>
                <button
                  className="nav-item"
                  data-state={activeTab === "profile" ? "active" : "inactive"}
                  aria-pressed={activeTab === "profile"}
                  onClick={() => handleTabChange("profile")}
                >
                  <Flex align="center" gap="3">
                    <Icon icon="lucide:user" width="18" height="18" />
                    <Text size="2" weight="medium">
                      {t("settings.profile")}
                    </Text>
                  </Flex>
                </button>
              </Flex>
              </Box>
            </Box>

            {/* Content Area */}
            <Box className="settings-content">
              <AnimatePresence mode="wait">
                {activeTab === "general" && (
                  <motion.div
                    key="general"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <GeneralSettings />
                  </motion.div>
                )}
                {activeTab === "notifications" && (
                  <motion.div
                    key="notifications"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <NotificationSettings />
                  </motion.div>
                )}
                {activeTab === "backups" && (
                  <motion.div
                    key="backups"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <BackupSettings />
                  </motion.div>
                )}
                {activeTab === "api" && (
                  <motion.div
                    key="api"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <ApiKeySettings />
                  </motion.div>
                )}
                {activeTab === "profile" && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                  >
                    <ProfileSettings />
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          </Flex>
        </Card>
      </Box>
    </>
  );
}
