import { Theme } from "@radix-ui/themes";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import i18n from "../i18n";
import { getLatencyColor, getLatencyTone } from "../lib/latency";
import { ServerLatency } from "./ServerLatency";
import { ServerOptionLabel } from "./ServerOptionLabel";

const wrap = (ui: React.ReactNode) => <Theme>{ui}</Theme>;

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
});

describe("shared latency thresholds", () => {
  it("classifies <100ms green, 100-249ms amber, and >=250ms red", () => {
    expect(getLatencyTone(0)).toBe("green");
    expect(getLatencyTone(99)).toBe("green");
    expect(getLatencyTone(100)).toBe("amber");
    expect(getLatencyTone(186)).toBe("amber");
    expect(getLatencyTone(249)).toBe("amber");
    expect(getLatencyTone(250)).toBe("red");
    expect(getLatencyColor(42)).toBe("var(--green-11)");
    expect(getLatencyColor(186)).toBe("var(--amber-11)");
    expect(getLatencyColor(280)).toBe("var(--red-11)");
  });
});

describe("ServerLatency", () => {
  it("uses red for unreachable running servers and gray for unreachable stopped servers", () => {
    const { rerender } = render(
      wrap(<ServerLatency networkStatus={{ reachable: false, latency: 0 }} running />)
    );
    expect(screen.getByText("Unreachable").getAttribute("data-accent-color")).toBe("red");

    rerender(wrap(<ServerLatency networkStatus={{ reachable: false, latency: 0 }} running={false} />));
    expect(screen.getByText("Unreachable").getAttribute("data-accent-color")).toBe("gray");
  });

  it("renders unified color thresholds for reachable latency and an em dash when absent", () => {
    const { rerender } = render(
      wrap(<ServerLatency networkStatus={{ reachable: true, latency: 186 }} />)
    );
    expect(screen.getByText("186ms").style.color).toBe("var(--amber-11)");

    rerender(wrap(<ServerLatency networkStatus={{ reachable: true, latency: 260 }} />));
    expect(screen.getByText("260ms").style.color).toBe("var(--red-11)");

    rerender(wrap(<ServerLatency />));
    expect(screen.getByText("—")).toBeTruthy();
  });
});

describe("ServerOptionLabel", () => {
  it("renders status dot, latency tone, and avoids dangling dash when networkStatus is absent", () => {
    const { container, rerender } = render(
      wrap(
        <ServerOptionLabel
          server={{
            id: "s1",
            serverName: "hk-edge",
            bootStatus: "running",
            networkStatus: { reachable: true, latency: 186 },
          }}
        />
      )
    );
    expect(container.querySelector(".server-option-label__dot")?.getAttribute("data-running")).toBe("true");
    expect(container.querySelector(".server-option-label__detail")?.getAttribute("data-tone")).toBe("amber");
    expect(screen.getByText("186ms")).toBeTruthy();

    rerender(
      wrap(
        <ServerOptionLabel
          server={{
            id: "s2",
            serverName: "us-staging",
            bootStatus: "running",
            networkStatus: { reachable: false, latency: 0 },
          }}
        />
      )
    );
    expect(container.querySelector(".server-option-label__detail")?.getAttribute("data-tone")).toBe("red");

    rerender(
      wrap(
        <ServerOptionLabel
          server={{
            id: "s3",
            serverName: "jp-stopped",
            bootStatus: "stopped",
            networkStatus: { reachable: false, latency: 0 },
          }}
        />
      )
    );
    expect(container.querySelector(".server-option-label__dot")?.getAttribute("data-running")).toBe("false");
    expect(container.querySelector(".server-option-label__detail")?.getAttribute("data-tone")).toBe("gray");

    rerender(
      wrap(
        <ServerOptionLabel
          server={{
            id: "s4",
            serverName: "new-node",
            bootStatus: "stopped",
          }}
        />
      )
    );
    expect(container.textContent).toBe("new-node(Stopped)");
    expect(container.textContent).not.toContain("·");
    expect(container.textContent).not.toMatch(/-\s*\)/);
  });
});
