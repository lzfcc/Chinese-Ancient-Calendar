import { describe, expect, it } from "vitest";
import { convertLatex } from "../../src/app/components/utils/index.js";

describe("convertLatex", () => {
  it("does not mutate its input, so re-rendering yields the same formula", () => {
    const terms = [0, 1, 1, 7];
    const first = convertLatex(terms);

    expect(terms).toEqual([0, 1, 1, 7]);
    expect(convertLatex(terms)).toBe(first);
    expect(first).toBe(
      "\\[0 + {1 \\over {1 + {1 \\over {1 + {1 \\over {7}}}}}}\\]"
    );
  });
});
