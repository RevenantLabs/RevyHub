import { afterEach, describe, expect, it, vi } from "vitest";
import { renderFeature, screen, waitFor } from "@/core/testing/render";
import { withMswHandlers } from "@/core/testing/msw";
import { resetHorizonClients } from "@/core/horizon/client";
import { BalanceViewerPanel } from "@/features/balance-viewer/components/BalanceViewerPanel";
import { copy, errorCopy } from "@/features/balance-viewer/copy";
import { handlers } from "@/features/balance-viewer/msw/handlers";
import { downloadBlob } from "@/features/balance-viewer/lib/export";
import {
  accountId,
  unknownAccountId
} from "@/features/balance-viewer/fixtures/balanceViewer.fixture";

vi.mock("@/features/balance-viewer/lib/export", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/balance-viewer/lib/export")>();
  return { ...actual, downloadBlob: vi.fn() };
});

withMswHandlers(...handlers);

afterEach(() => {
  vi.clearAllMocks();
});

describe("BalanceViewerPanel export as JSON", () => {
  it("does not offer an export before a successful lookup", () => {
    renderFeature(<BalanceViewerPanel />);
    expect(screen.queryByRole("button", { name: copy.exportLabel })).not.toBeInTheDocument();
  });

  it("downloads a snapshot of the loaded balances", async () => {
    resetHorizonClients();
    const { user } = renderFeature(<BalanceViewerPanel />);

    await user.type(screen.getByLabelText(copy.formLabel), accountId);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await user.click(await screen.findByRole("button", { name: copy.exportLabel }));

    expect(downloadBlob).toHaveBeenCalledTimes(1);
    const [blob, filename] = vi.mocked(downloadBlob).mock.calls[0]!;
    expect(blob.type).toBe("application/json");
    expect(filename).toContain(accountId.slice(0, 8));
  });

  it("withdraws the export when a later lookup fails", async () => {
    resetHorizonClients();
    const { user } = renderFeature(<BalanceViewerPanel />);
    const input = screen.getByLabelText(copy.formLabel);

    await user.type(input, accountId);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("button", { name: copy.exportLabel });

    await user.clear(input);
    await user.type(input, unknownAccountId);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    await waitFor(() =>
      expect(screen.getByText(errorCopy.account_not_found.title)).toBeInTheDocument()
    );
    expect(screen.queryByRole("button", { name: copy.exportLabel })).not.toBeInTheDocument();
  });
});
