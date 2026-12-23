import { sponsor, sponsored, third } from "@/features/sponsorship-chain/fixtures/sponsorshipChain.fixture";
export const adverseObject = { transactionSource: sponsor, operations: [
  { type: "end_sponsoring_future_reserves", source: third },
  { type: "begin_sponsoring_future_reserves", sponsored_id: sponsored },
  { type: "payment", source: sponsored }
] };
export const adverseJson = JSON.stringify(adverseObject, null, 2);
