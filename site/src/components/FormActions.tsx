import { Icon } from "@iconify/react/offline";
import { Button, Flex, Spinner, Text } from "@radix-ui/themes";
import { useTranslation } from "react-i18next";

export function FormActions({
  onCancel,
  onSubmit,
  submitting,
  label,
  busyLabel,
  editing = false,
  errorMessage,
}: {
  onCancel: () => void;
  onSubmit: () => void;
  submitting: boolean;
  label: string;
  busyLabel: string;
  editing?: boolean;
  errorMessage?: string;
}) {
  const { t } = useTranslation();
  return (
    <Flex
      justify={errorMessage ? "between" : "end"}
      align="center"
      gap="3"
      wrap="wrap"
      className="form-actions"
    >
      {errorMessage && (
        <Flex align="center" gap="2" role="alert" style={{ flex: "1 1 200px", minWidth: 0 }}>
          <Icon icon="lucide:alert-circle" width="15" height="15" style={{ color: "var(--red-11)", flexShrink: 0 }} />
          <Text size="2" color="red" weight="medium">
            {errorMessage}
          </Text>
        </Flex>
      )}
      <Flex justify="end" gap="3" className="ml-auto shrink-0">
        <Button type="button" variant="soft" color="gray" onClick={onCancel} disabled={submitting}>
          {t("common.cancel")}
        </Button>
        <Button type="button" disabled={submitting} onClick={onSubmit}>
          {submitting ? (
            <Spinner size="1" />
          ) : (
            <Icon icon={editing ? "lucide:check" : "lucide:plus"} width="16" height="16" />
          )}
          {submitting ? busyLabel : label}
        </Button>
      </Flex>
    </Flex>
  );
}
