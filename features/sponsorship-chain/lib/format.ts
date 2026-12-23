import { copy, fieldNames } from "@/features/sponsorship-chain/copy";
import type { InputProblem } from "@/features/sponsorship-chain/types";
export function formatLocation(problem: InputProblem): string {
  const field = Object.hasOwn(fieldNames, problem.field) ? fieldNames[problem.field] : fieldNames.input;
  return problem.row === undefined ? field : `${copy.row} ${problem.row}, ${field}`;
}
export function operationLabel(index: number): string { return `${copy.row} ${index + 1}`; }
