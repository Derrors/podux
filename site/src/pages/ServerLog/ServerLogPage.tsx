import { useParams, useNavigate } from "react-router-dom";
import { Button, Card, Flex } from "@radix-ui/themes";
import { Icon } from "@iconify/react/offline";
import { useTranslation } from "react-i18next";
import { PageHeader } from "../../components/PageHeader";
import { ServerLogViewer } from "../../components/ServerLogViewer";
import { useDelayedMount } from "../../hooks/useDelayedMount";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { motion } from "framer-motion";

export function ServerLogPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const mounted = useDelayedMount();
  const mobile = useMediaQuery("(max-width: 760px)");

  return (
    <Flex direction="column" gap="5">
      <PageHeader
        title={t("server.connectionLogs")}
        visible={mounted}
        extra={
          <Button variant="soft" color="gray" onClick={() => navigate("/servers")}>
            <Icon icon="lucide:arrow-left" width="16" height="16" />
            {t("server.backToServers")}
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={mounted ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.3, delay: 0.05, ease: "easeOut" }}
      >
        <Card size="3" className="resource-panel">
          <ServerLogViewer
            serverId={id!}
            height={mobile ? "calc(100dvh - 360px)" : "calc(100dvh - 300px)"}
            showHeading={false}
          />
        </Card>
      </motion.div>
    </Flex>
  );
}
