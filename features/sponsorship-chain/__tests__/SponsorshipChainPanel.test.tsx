import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { SponsorshipChainPanel } from "@/features/sponsorship-chain/components/SponsorshipChainPanel";
import { copy } from "@/features/sponsorship-chain/copy";
describe("SponsorshipChainPanel", () => {
  it("loads sample, validates, and resets without old findings", async () => {
    const { user } = renderFeature(<SponsorshipChainPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByText(copy.complete)).toBeInTheDocument();
    expect(screen.getByText(copy.unsupported)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.clear }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.complete)).not.toBeInTheDocument();
  });
  it("shows row and field after invalid input and supports correction", async () => {
    const { user } = renderFeature(<SponsorshipChainPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste("{");
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByRole("alert")).toHaveTextContent("Input:");
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByText(copy.complete)).toBeInTheDocument();
  });
  it("clears a refused seed from the form", async () => {
    const { user } = renderFeature(<SponsorshipChainPanel />);
    const seed = "S" + "A".repeat(55);
    await user.paste(seed);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
    expect(screen.queryByText(seed)).not.toBeInTheDocument();
  });
});
