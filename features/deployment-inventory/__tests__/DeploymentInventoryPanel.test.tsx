import { describe, expect, it } from "vitest";
import { renderFeature, screen, waitFor } from "@/core/testing/render";
import { DeploymentInventoryPanel } from "@/features/deployment-inventory/components/DeploymentInventoryPanel";
import { copy, errorCopy } from "@/features/deployment-inventory/copy";
import { sampleJson, secretSeed, sharedB } from "@/features/deployment-inventory/fixtures/records.fixture";
import { emptyJson } from "@/features/deployment-inventory/fixtures/records.fixture";
import { invalidContractRow } from "@/features/deployment-inventory/fixtures/boundary.fixture";

async function pasteAndBuild(text: string) {
  const view = renderFeature(<DeploymentInventoryPanel />);
  await view.user.click(screen.getByLabelText(copy.formLabel));
  await view.user.paste(text);
  await view.user.click(screen.getByRole("button", { name: copy.submit }));
  return view;
}

describe("DeploymentInventoryPanel", () => {
  it("renders the empty state and sample annotation before any input", () => {
    renderFeature(<DeploymentInventoryPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.sampleExpected)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveAccessibleDescription(copy.formHint);
  });

  it("announces empty input once", async () => {
    const { user } = renderFeature(<DeploymentInventoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const alerts = await screen.findAllByRole("alert");
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent(errorCopy.empty_input.title);
  });

  it("loads the sample and shows reuse, native asset and missing installation", async () => {
    const { user } = renderFeature(<DeploymentInventoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.incompleteTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.findingReuse)).toBeInTheDocument();
    expect(screen.getByText(copy.findingMissing)).toBeInTheDocument();
    expect(screen.getAllByText(copy.findingChanged).length).toBeGreaterThan(0);
    expect(screen.getAllByText(sharedB).length).toBeGreaterThan(0);
    expect(screen.getByText(/XLM \(native\)/)).toBeInTheDocument();
  });

  it("distinguishes an empty result from invalid input", async () => {
    await pasteAndBuild(emptyJson);
    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();
    expect(screen.queryByText(errorCopy.invalid_json.title)).not.toBeInTheDocument();
  });

  it("points at the invalid row and field", async () => {
    await pasteAndBuild(invalidContractRow);
    expect(await screen.findByRole("alert")).toHaveTextContent("deployments, row 1, contractId");
  });

  it("lets the user correct invalid input", async () => {
    const { user } = await pasteAndBuild("{");
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.invalid_json.title);
    const field = screen.getByLabelText(copy.formLabel);
    await user.clear(field);
    await user.paste(sampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.summaryTitle)).toBeInTheDocument();
  });

  it("refuses a secret seed and never renders it", async () => {
    const { container } = await pasteAndBuild(secretSeed);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key_rejected.title);
    await waitFor(() => expect(container.textContent).not.toContain(secretSeed));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("renders imported text as inert text", async () => {
    const payload = JSON.parse(sampleJson) as { deployments: { source: string }[] };
    payload.deployments[0].source = "<img src=x onerror=alert(1)>";
    const { container } = await pasteAndBuild(JSON.stringify(payload));
    expect(await screen.findByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });

  it("reset clears the form and the previous result", async () => {
    const { user } = renderFeature(<DeploymentInventoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.summaryTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });
});
