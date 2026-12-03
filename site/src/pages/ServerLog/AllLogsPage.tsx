import { Card, Flex } from "@radix-ui/themes";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { PageHeader } from "../../components/PageHeader";
import { ServerLogViewer } from "../../components/ServerLogViewer";
import { useDelayedMount } from "../../hooks/useDelayedMount";
import { useMediaQuery } from "../../hooks/useMediaQuery";

/** The whole frpc log: every server's lines, named, plus lines that belong to no server. */
export function AllLogsPage() {
  const { t } = useTranslation();
  const mounted = useDelayedMount();
  const mobile = useMediaQuery("(max-width: 760px)");

  return (
    <Flex direction="column" gap="5">
      <PageHeader title={t("server.allLogs")} visible={mounted} />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={mounted ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.3, delay: 0.05, ease: "easeOut" }}
      >
        <Card size="3" className="resource-panel">
          <ServerLogViewer
            serverId="all"
            height={mobile ? "calc(100dvh - 340px)" : "calc(100dvh - 300px)"}
            showHeading={false}
          />
        </Card>
      </motion.div>
    </Flex>
  );
}
