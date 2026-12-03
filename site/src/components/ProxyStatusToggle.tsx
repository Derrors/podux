import { Tooltip } from "@radix-ui/themes";
import { Icon } from "@iconify/react/offline";
import { useTranslation } from "react-i18next";

interface ProxyStatusToggleProps {
  enabled: boolean;
  toggling: boolean;
  onToggle: () => void;
}

/** Interactive switch pill that toggles the desired proxy/visitor enabled state on click. */
export function ProxyStatusToggle({ enabled, toggling, onToggle }: ProxyStatusToggleProps) {
  const { t } = useTranslation();
  const actionLabel = enabled ? t("proxy.clickToDisable") : t("proxy.clickToEnable");
  return (
    <Tooltip content={actionLabel}>
      <button
        type="button"
        className="proxy-status-toggle"
        data-enabled={enabled ? "true" : "false"}
        onClick={onToggle}
        disabled={toggling}
        aria-pressed={enabled}
        aria-label={actionLabel}
      >
        <span className="proxy-status-toggle__track" aria-hidden="true">
          {toggling ? (
            <Icon
              icon="lucide:loader-2"
              width="11"
              height="11"
              className="mx-auto animate-spin"
              style={{ color: "white" }}
            />
          ) : (
            <span className="proxy-status-toggle__thumb" />
          )}
        </span>
        <span>{enabled ? t("proxy.enabled") : t("proxy.disabled")}</span>
      </button>
    </Tooltip>
  );
}
