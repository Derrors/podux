import type { ReactNode } from "react";
import { Flex, Text } from "@radix-ui/themes";

export function ResourceListToolbar({
  title,
  children,
  actions,
  summary,
  help,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  summary?: ReactNode;
  help?: ReactNode;
}) {
  return (
    <div className="resource-toolbar">
      <Flex justify="between" align="center" gap="3" wrap="wrap">
        <Flex align="center" gap="2" wrap="wrap" className="min-w-0">
          <Text as="div" size="3" weight="bold">
            {title}
          </Text>
          {summary && (
            <Text as="span" size="2" color="gray">
              {summary}
            </Text>
          )}
          {help}
        </Flex>
        {actions}
      </Flex>
      <div className="resource-toolbar__controls">{children}</div>
    </div>
  );
}
