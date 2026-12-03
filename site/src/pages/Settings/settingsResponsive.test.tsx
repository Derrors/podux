import { Theme } from "@radix-ui/themes";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n";
import * as api from "../../lib/api";
import { mockViewport } from "../../test/mediaQuery";
import { ApiKeySettings } from "./ApiKeySettings";
import { BackupSettings } from "./BackupSettings";

const wrap = (ui: React.ReactNode) => <Theme>{ui}</Theme>;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Settings mobile card views", () => {
  it("renders BackupSettings as mobile cards at 390px and triggers download and delete", async () => {
    mockViewport(390);
    vi.spyOn(api, "apiGet").mockResolvedValue({
      backups: [
        {
          name: "podux_auto_20261203.zip",
          size: 2_621_440,
          modified: "2026-12-03T05:55:05Z",
          auto: true,
        },
      ],
      schedule: { cron: "0 3 * * *", keep: 7 },
    });
    const fetchSpy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue({ blob: () => Promise.resolve(new Blob(["zip"])) } as Response);
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const createUrl = vi.fn().mockReturnValue("blob:backup");
    const revokeUrl = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    Object.defineProperty(URL, "createObjectURL", { value: createUrl, configurable: true, writable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: revokeUrl, configurable: true, writable: true });

    try {
      const { container } = render(wrap(<BackupSettings />));

      await waitFor(() => expect(screen.getByText("podux_auto_20261203.zip")).toBeTruthy());
      expect(screen.queryByRole("table")).toBeNull();
      expect(container.querySelectorAll(".settings-mobile-card")).toHaveLength(1);

      fireEvent.click(screen.getByRole("button", { name: "Download" }));
      await waitFor(() =>
        expect(fetchSpy).toHaveBeenCalledWith("/api/system/backups/podux_auto_20261203.zip")
      );
      expect(createUrl).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
      expect(revokeUrl).toHaveBeenCalledWith("blob:backup");

      // Restore button opens confirmation dialog without clipping
      fireEvent.click(screen.getByRole("button", { name: "Restore" }));
      const restoreDialog = await screen.findByRole("alertdialog");
      expect(restoreDialog.textContent).toContain("podux_auto_20261203.zip");
      fireEvent.click(restoreDialog.querySelectorAll("button")[0]);

      fireEvent.click(screen.getByRole("button", { name: "Delete" }));
      const confirmDialog = await screen.findByRole("alertdialog");
      const confirmDelete = confirmDialog.querySelectorAll("button");
      fireEvent.click(confirmDelete[confirmDelete.length - 1]);
      await waitFor(() =>
        expect(fetchSpy).toHaveBeenCalledWith("/api/system/backups/podux_auto_20261203.zip", {
          method: "DELETE",
        })
      );
    } finally {
      Object.defineProperty(URL, "createObjectURL", { value: origCreate, configurable: true, writable: true });
      Object.defineProperty(URL, "revokeObjectURL", { value: origRevoke, configurable: true, writable: true });
    }
  });

  it("renders ApiKeySettings as mobile cards at 390px and supports creating and deleting keys", async () => {
    mockViewport(390);
    vi.spyOn(api, "apiGet").mockResolvedValue([
      {
        id: "k1",
        name: "Prometheus Scraper",
        prefix: "pdx_demo_9f2a",
        scope: "read",
        lastUsedAt: "",
        created: "2026-11-05 14:04:53.000Z",
      },
    ]);
    const postSpy = vi.spyOn(api, "apiPost").mockResolvedValue({
      key: {
        id: "k2",
        name: "CI Bot",
        prefix: "pdx_new_1234",
        scope: "read",
        lastUsedAt: "",
        created: "2026-12-03 10:00:00.000Z",
      },
      token: "pdx_new_1234_secret",
    });
    const fetchSpy = vi.spyOn(api, "apiFetch").mockResolvedValue({} as Response);

    const { container } = render(wrap(<ApiKeySettings />));

    await waitFor(() => expect(screen.getByText("Prometheus Scraper")).toBeTruthy());
    expect(container.querySelectorAll(".settings-mobile-card")).toHaveLength(1);

    fireEvent.change(screen.getByPlaceholderText("e.g. Prometheus"), { target: { value: "CI Bot" } });
    fireEvent.click(screen.getByRole("button", { name: "Create key" }));
    await waitFor(() => expect(postSpy).toHaveBeenCalledWith("/api/api-keys", { name: "CI Bot", scope: "read" }));
    expect(await screen.findByText("pdx_new_1234_secret")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const confirmDialog = await screen.findByRole("alertdialog");
    const confirmButtons = confirmDialog.querySelectorAll("button");
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);
    await waitFor(() =>
      expect(fetchSpy).toHaveBeenCalledWith("/api/api-keys/k1", { method: "DELETE" })
    );
  });
});
