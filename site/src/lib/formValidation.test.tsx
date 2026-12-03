import type { ReactNode } from "react";
import { Theme } from "@radix-ui/themes";
import { act, cleanup, render, renderHook, screen, waitFor } from "@testing-library/react";
import { ClientResponseError } from "pocketbase";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../i18n";
import * as api from "./api";
import * as formScroll from "./formScroll";
import pb from "./pocketbase";
import { FormActions } from "../components/FormActions";
import { useProxyForm } from "../pages/Proxies/ProxyFormPage/useProxyForm";
import { useServerForm } from "../pages/Servers/ServerFormPage/useServerForm";
import { useVisitorForm } from "../pages/Visitors/VisitorFormPage/useVisitorForm";

function routerWrapper(path: string, routePath: string) {
  return ({ children }: { children: ReactNode }) => (
    <Theme>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={children} />
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    </Theme>
  );
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("scrollToFirstFormError", () => {
  it("scrolls to the first invalid FormItem and focuses its first enabled control", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);

    const { container } = render(
      <div>
        <div data-form-error="true">
          <input disabled />
          <input aria-label="Target field" />
        </div>
      </div>
    );
    const errorBox = container.querySelector<HTMLElement>('[data-form-error="true"]')!;
    const scrollIntoView = vi.fn();
    errorBox.scrollIntoView = scrollIntoView;

    const input = screen.getByRole("textbox", { name: "Target field" });
    const focus = vi.spyOn(input, "focus");

    formScroll.scrollToFirstFormError(container);

    expect(raf).toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "center" });
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});

describe("FormActions error banner", () => {
  it("renders an alert message when errorMessage is present and hides it when cleared", () => {
    const { rerender } = render(
      <Theme>
        <FormActions
          onCancel={vi.fn()}
          onSubmit={vi.fn()}
          submitting={false}
          label="Save"
          busyLabel="Saving"
          errorMessage="Please fix the highlighted fields"
        />
      </Theme>
    );
    expect(screen.getByRole("alert").textContent).toContain("Please fix the highlighted fields");

    rerender(
      <Theme>
        <FormActions
          onCancel={vi.fn()}
          onSubmit={vi.fn()}
          submitting={false}
          label="Save"
          busyLabel="Saving"
        />
      </Theme>
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("form validation error cleanup and server conflict focus", () => {
  it("clears hidden and resolved errors in useProxyForm and scrolls on server field conflicts", async () => {
    const create = vi.fn().mockRejectedValue(
      new ClientResponseError({
        status: 400,
        response: {
          data: { remotePort: { code: "validation_port_conflict", params: { name: "ssh" } } },
        },
      })
    );
    vi.spyOn(pb, "collection").mockReturnValue({ create } as never);
    vi.spyOn(api, "apiGet").mockResolvedValue([
      { id: "s1", serverName: "Edge", bootStatus: "running" },
    ]);
    const scrollSpy = vi.spyOn(formScroll, "scrollToFirstFormError").mockImplementation(() => {});

    const { result } = renderHook(() => useProxyForm(), {
      wrapper: routerWrapper("/proxies/new", "/proxies/new"),
    });
    await waitFor(() => expect(result.current.formData.serverId).toBe("s1"));

    // Switch to HTTP, submit empty -> subdomain required error
    act(() => result.current.handleChange("type", "http"));
    act(() => result.current.handleChange("name", "web-app"));
    act(() => result.current.handleChange("localPort", "8080"));
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.subdomain).toBeTruthy();
    expect(scrollSpy).toHaveBeenCalledTimes(1);

    // Adding a custom domain resolves the missing subdomain error
    act(() => result.current.handleChange("customDomains", ["app.example.test"]));
    expect(result.current.errors.subdomain).toBeUndefined();

    // Switching back to TCP clears HTTP errors and keeps form clean
    act(() => result.current.handleChange("customDomains", []));
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.subdomain).toBeTruthy();
    act(() => result.current.handleChange("type", "tcp"));
    expect(result.current.errors.subdomain).toBeUndefined();
    expect(result.current.errors.customDomains).toBeUndefined();

    // Enabling a plugin clears hidden local/remote port errors
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.remotePort).toBeTruthy();
    act(() => result.current.setPlugin({ enabled: true }));
    expect(result.current.errors.remotePort).toBeUndefined();
    act(() => result.current.setPlugin({ enabled: false }));

    // Server conflict maps to remotePort and calls scrollToFirstFormError
    scrollSpy.mockClear();
    act(() => result.current.handleChange("remotePort", "22022"));
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.remotePort).toBeTruthy();
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it("clears OIDC errors when switching auth method in useServerForm", async () => {
    vi.spyOn(api, "apiGet").mockResolvedValue({ frp: "0.71.1" });
    const scrollSpy = vi.spyOn(formScroll, "scrollToFirstFormError").mockImplementation(() => {});

    const { result } = renderHook(() => useServerForm(), {
      wrapper: routerWrapper("/servers/new", "/servers/new"),
    });

    act(() => {
      result.current.handleChange("serverName", "edge-1");
      result.current.handleChange("serverAddr", "edge.example.test");
      result.current.handleAuthChange("method", "oidc");
    });
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.oidcClientId).toBeTruthy();
    expect(result.current.errors.oidcTokenEndpoint).toBeTruthy();
    expect(scrollSpy).toHaveBeenCalledTimes(1);

    act(() => result.current.handleAuthChange("method", "token"));
    expect(result.current.errors.oidcClientId).toBe("");
    expect(result.current.errors.oidcTokenEndpoint).toBe("");
    expect(Object.values(result.current.errors).find(Boolean)).toBeUndefined();
  });

  it("clears hidden fallback/bindPort errors in useVisitorForm and scrolls on server conflicts", async () => {
    const create = vi.fn().mockRejectedValue(
      new ClientResponseError({
        status: 400,
        response: {
          data: { bindPort: { code: "validation_bind_conflict", params: { name: "other" } } },
        },
      })
    );
    const getFullList = vi.fn().mockResolvedValue([]);
    vi.spyOn(pb, "collection").mockReturnValue({ create, getFullList } as never);
    vi.spyOn(api, "apiGet").mockResolvedValue([
      { id: "s1", serverName: "Edge", bootStatus: "running" },
    ]);
    const scrollSpy = vi.spyOn(formScroll, "scrollToFirstFormError").mockImplementation(() => {});

    const { result } = renderHook(() => useVisitorForm(), {
      wrapper: routerWrapper("/visitors/new", "/visitors/new"),
    });
    await waitFor(() => expect(result.current.formData.serverId).toBe("s1"));

    // XTCP fallbackTimeoutMs error clears when switching type away from xtcp
    act(() => {
      result.current.handleChange("name", "db-tunnel");
      result.current.handleChange("type", "xtcp");
      result.current.handleChange("serverName", "db-secret");
      result.current.handleChange("secretKey", "super-secret");
      result.current.handleChange("bindPort", "15432");
      result.current.handleChange("fallbackTo", "v_fallback");
      result.current.handleChange("fallbackTimeoutMs", "abc");
    });
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.fallbackTimeoutMs).toBeTruthy();

    act(() => result.current.handleChange("type", "stcp"));
    expect(result.current.errors.fallbackTimeoutMs).toBeUndefined();

    // Toggling noBind clears bindPort error
    act(() => result.current.handleChange("bindPort", ""));
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.bindPort).toBeTruthy();
    act(() => result.current.handleChange("noBind", true));
    expect(result.current.errors.bindPort).toBeUndefined();

    // Server bindPort conflict calls scrollToFirstFormError
    scrollSpy.mockClear();
    act(() => {
      result.current.handleChange("noBind", false);
      result.current.handleChange("bindPort", "15432");
    });
    await act(async () => result.current.handleSubmit());
    expect(result.current.errors.bindPort).toBeTruthy();
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });
});
