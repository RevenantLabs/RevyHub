import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useCheckpointRecovery } from "../hooks/useCheckpointRecovery";
import { sampleInput } from "../fixtures/checkpointRecovery.fixture";
it("clears earlier results when input is invalid and after reset", async () => { const { result } = renderHook(() => useCheckpointRecovery()); await act(async () => { await result.current.submit(sampleInput); }); expect(result.current.state.status).toBe("success"); await act(async () => { await result.current.submit("{"); }); expect(result.current.state.status).toBe("error"); act(() => result.current.reset()); expect(result.current.state).toEqual({ status: "idle" }); });
