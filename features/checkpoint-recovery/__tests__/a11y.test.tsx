import { expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { CheckpointRecoveryPanel } from "../components/CheckpointRecoveryPanel";
import { copy } from "../copy";
it("has no axe violations before input", async () => { const { container } = renderFeature(<CheckpointRecoveryPanel />); await expectNoAxeViolations(container); });
it("has no axe violations with detail views", async () => { const { container, user } = renderFeature(<CheckpointRecoveryPanel />); await user.click(screen.getByRole("button", { name: copy.sample })); await user.click(screen.getByRole("button", { name: copy.submit })); await screen.findByText(copy.resultTitle); await expectNoAxeViolations(container); expect(screen.getAllByText(/streams\[0\]/).length).toBeGreaterThan(0); });
