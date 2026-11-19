import { createContext, useContext } from "react";

/** Bucket count from the nearest <BallCourt>, so anything rendered inside it can show the score. */
export const BucketsContext = createContext(0);

export function useBucketCount() {
  return useContext(BucketsContext);
}
