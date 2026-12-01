import { cx } from "@utils/cx";

describe("cx", () => {
  it("joins the class names that are set", () => {
    expect(cx("a", false, "b", null, undefined, "c")).toBe("a b c");
  });

  it("gives an empty string when none are", () => {
    expect(cx(false, null)).toBe("");
  });
});
