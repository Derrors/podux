import { Flex, Text } from "@radix-ui/themes";
import { useTranslation } from "react-i18next";
import { getLatencyTone, type LatencyTone } from "../lib/latency";
import type { ServerOption } from "../pages/Proxies/ProxyFormPage/useProxyForm";

/**
 * Consistent server dropdown item: status indicator, server name, explicit running/stopped
 * state, and optional reachability/latency without ever rendering a dangling dash.
 */
export function ServerOptionLabel({ server }: { server: ServerOption }) {
  const { t } = useTranslation();
  const running = server.bootStatus === "running";
  const net = server.networkStatus;
  const detail = net
    ? net.reachable
      ? `${net.latency}ms`
      : t("server.unreachable")
    : null;
  const detailTone: LatencyTone | "gray" | undefined = net
    ? net.reachable
      ? getLatencyTone(net.latency)
      : running
        ? "red"
        : "gray"
    : undefined;

  return (
    <Flex align="center" gap="2" className="server-option-label min-w-0">
      <span
        aria-hidden="true"
        className="server-option-label__dot"
        data-running={running ? "true" : "false"}
      />
      <Text size="2" weight="medium">
        {server.serverName}
      </Text>
      <Text size="1" className="server-option-label__meta">
        ({running ? t("server.running") : t("server.stopped")}
        {detail && (
          <>
            {" · "}
            <span className="server-option-label__detail" data-tone={detailTone}>
              {detail}
            </span>
          </>
        )}
        )
      </Text>
    </Flex>
  );
}
