import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { AliasConflictsPanel } from "@/features/alias-conflicts/components/AliasConflictsPanel";
import { copy } from "@/features/alias-conflicts/copy";
import { Keypair } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
describe("AliasConflictsPanel", () => {
  it("loads sample, compares and resets without old results", async () => {
    const { user } = renderFeature(<AliasConflictsPanel />);
    await user.click(screen.getByRole("button", { name: copy.sample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByText(copy.statusFindings)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.queryByText(copy.statusFindings)).not.toBeInTheDocument();
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });
  it("shows a row-linked error then permits correction", async () => {
    const { user } = renderFeature(<AliasConflictsPanel />);
    await user.type(screen.getByRole("textbox", { name: copy.firstLabel }), "bad");
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByText(/export 1: Correct the JSON syntax/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.sample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(screen.getByText(copy.statusFindings)).toBeInTheDocument();
  });
  it("rejects and clears private key material", async () => {
    const key = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 3)).secret();
    const { user, container } = renderFeature(<AliasConflictsPanel />);
    const first = screen.getByRole("textbox", { name: copy.firstLabel });
    await user.type(first, key);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(first).toHaveValue("");
    expect(container.textContent).not.toContain(key);
  });
  it("names the affected export when a local file is too large", async () => {
    const { user } = renderFeature(<AliasConflictsPanel />);
    await user.upload(screen.getByLabelText(`${copy.chooseFile} 2`), new File(["x".repeat(32_001)], "large.json", { type: "application/json" }));
    expect(screen.getByRole("alert")).toHaveTextContent(`${copy.secondLabel}: ${copy.fileTooLarge}`);
  });
});
