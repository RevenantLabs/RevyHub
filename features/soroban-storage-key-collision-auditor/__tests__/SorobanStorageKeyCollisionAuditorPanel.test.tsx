import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { SorobanStorageKeyCollisionAuditorPanel } from "@/features/soroban-storage-key-collision-auditor/components/SorobanStorageKeyCollisionAuditorPanel";
import {
  copy,
  errorCopy,
} from "@/features/soroban-storage-key-collision-auditor/copy";
import { syntheticSecretSeed } from "@/features/soroban-storage-key-collision-auditor/fixtures/boundary.fixture";

describe("SorobanStorageKeyCollisionAuditorPanel", () => {
  it("renders collisions, preserves invalid rows, and refuses secret seeds", async () => {
    const { user } = renderFeature(
      <SorobanStorageKeyCollisionAuditorPanel />,
    );
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadNormalExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.groupsTitle)).toBeInTheDocument();
    expect(screen.getByText("Collision (2x)")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadBoundaryExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.invalidTitle)).toBeInTheDocument();
    expect(screen.getByText(/Row #5 \(row-bad\)/)).toBeInTheDocument();

    const batchField = screen.getByLabelText(
      new RegExp(copy.batchLabel.slice(0, 15)),
    );
    await user.clear(batchField);
    await user.click(batchField);
    await user.paste(syntheticSecretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(errorCopy.invalid_input.title),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(syntheticSecretSeed);
  });
});
