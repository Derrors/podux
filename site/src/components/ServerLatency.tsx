import { Flex, Text, Badge } from "@radix-ui/themes";
import { Icon } from "@iconify/react/offline";
import { useTranslation } from "react-i18next";
import { getLatencyColor } from "../lib/latency";

interface NetworkStatus {
  reachable: boolean;
  latency: number;
}

interface ServerLatencyProps {
  networkStatus?: NetworkStatus;
  /** Whether the server is expected to be running; failed probes on running servers use red. */
  running?: boolean;
  size?: "1" | "2" | "3";
}

export function ServerLatency({ networkStatus, running = true, size = "2" }: ServerLatencyProps) {
  const { t } = useTranslation();
  if (!networkStatus) {
    return (
      <Text size={size} color="gray">
        —
      </Text>
    );
  }

  if (!networkStatus.reachable) {
    return (
      <Badge color={running ? "red" : "gray"} variant="soft">
        <Icon icon="lucide:x" width="12" height="12" />
        {t("server.unreachable")}
      </Badge>
    );
  }

  const color = getLatencyColor(networkStatus.latency);

  return (
    <Flex align="center" gap="1">
      <Icon icon="lucide:zap" width="14" height="14" color={color} />
      <Text size={size} weight="medium" style={{ color }}>
        {networkStatus.latency}ms
      </Text>
    </Flex>
  );
}
