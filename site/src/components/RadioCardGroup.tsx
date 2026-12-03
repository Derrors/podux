import { Icon } from "@iconify/react/offline";
import { useTranslation } from "react-i18next";

export interface RadioCardOption {
  value: string;
  label: string;
  icon?: string;
  comingSoon?: boolean;
  incompatible?: boolean;
  incompatibleLabel?: string;
}

interface RadioCardGroupProps {
  options: RadioCardOption[];
  value: string;
  onChange: (value: string) => void;
  comingSoonLabel?: string;
}

export function RadioCardGroup({ options, value, onChange, comingSoonLabel }: RadioCardGroupProps) {
  const { t } = useTranslation();
  return (
    <div className="radio-card-group" role="group">
      {options.map((opt) => {
        const isActive = value === opt.value;
        const disabled = !!opt.comingSoon || !!opt.incompatible;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            data-active={isActive ? "true" : "false"}
            onClick={() => !disabled && onChange(opt.value)}
            className="radio-card"
          >
            {opt.icon && (
              <Icon
                icon={opt.icon}
                width="14"
                height="14"
                aria-hidden="true"
                color={isActive ? "currentColor" : "var(--gray-10)"}
              />
            )}
            <span>{opt.label}</span>
            {opt.comingSoon && (
              <span className="rounded bg-[var(--gray-4)] px-1 py-0.5 text-[10px] text-[var(--gray-11)]">
                {comingSoonLabel ?? t("common.comingSoon")}
              </span>
            )}
            {opt.incompatible && opt.incompatibleLabel && (
              <span className="rounded bg-[var(--amber-3)] px-1 py-0.5 text-[10px] text-[var(--amber-12)]">
                {opt.incompatibleLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
