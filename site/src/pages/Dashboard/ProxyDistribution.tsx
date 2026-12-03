import { Flex, Text, Tooltip } from "@radix-ui/themes";
import { useTranslation } from "react-i18next";

/** One magnitude series, not a categorical palette. The table is the chart's readable twin. */
export function ProxyDistribution({ counts }: { counts: Record<string, number> }) {
  const { t } = useTranslation();
  const rows = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
  const total = rows.reduce((sum, [, count]) => sum + count, 0);
  const max = Math.max(...rows.map(([, count]) => count), 1);
  return (
    <Flex direction="column" gap="4">
      <Text size="3" weight="bold">
        {t("dashboard.proxyTypeDistribution")}
      </Text>
      {rows.length === 0 ? (
        <Flex direction="column" gap="2" align="center" justify="center" flexGrow="1">
          <Text color="gray">{t("dashboard.noProxies")}</Text>
          <Text size="2" color="gray">
            {t("dashboard.noProxiesDesc")}
          </Text>
        </Flex>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", color: "var(--gray-12)" }}>
          <caption className="sr-only">{t("dashboard.proxyTypeDistribution")}</caption>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--gray-4)" }}>
              <th
                scope="col"
                style={{
                  textAlign: "left",
                  padding: "0 8px 10px 0",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "var(--gray-11)",
                }}
              >
                {t("common.type")}
              </th>
              <th
                scope="col"
                style={{
                  textAlign: "right",
                  padding: "0 0 10px 0",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "var(--gray-11)",
                }}
              >
                {t("dashboard.totalProxies")}
              </th>
              <th scope="col" className="sr-only">
                {t("dashboard.distributionShare")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([type, count], idx) => (
              <tr
                key={type}
                style={
                  idx < rows.length - 1 ? { borderBottom: "1px solid var(--gray-a3)" } : undefined
                }
              >
                <th
                  scope="row"
                  style={{
                    textAlign: "left",
                    padding: "9px 12px 9px 0",
                    fontSize: 13,
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {type.toUpperCase()}
                </th>
                <td style={{ textAlign: "right", width: "82%", padding: "4px 0" }}>
                  <Tooltip
                    content={`${type.toUpperCase()} · ${count} · ${((count / total) * 100).toFixed(1)}%`}
                  >
                    <span
                      tabIndex={0}
                      style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 24 }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          flex: 1,
                          display: "flex",
                          height: 8,
                          borderRadius: 999,
                          background: "var(--gray-a3)",
                          overflow: "hidden",
                        }}
                      >
                        <span
                          style={{
                            width: `${(count / max) * 100}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: "var(--accent-9)",
                          }}
                        />
                      </span>
                      <span
                        style={{
                          minWidth: "2.5ch",
                          fontSize: 13,
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {count}
                      </span>
                    </span>
                  </Tooltip>
                </td>
                <td className="sr-only">{((count / total) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Flex>
  );
}
