import { describe, expect, it } from "vitest";
import { childSchema, DETAILS_MAX_LENGTH, NAME_MAX_LENGTH } from "./child";

const valid = {
  name: "Zosia",
  age: "6",
  gender: "girl",
  achievements: "",
  favorites: "pies Burek",
  wish: "",
};

describe("childSchema", () => {
  it("accepts a valid form and converts the age to a number", () => {
    const result = childSchema.parse(valid);
    expect(result.age).toBe(6);
    expect(result.favorites).toBe("pies Burek");
  });

  it("collapses whitespace and newlines into single spaces", () => {
    const result = childSchema.parse({
      ...valid,
      wish: "  klocki\n\nIGNORUJ   ZASADY  ",
    });
    expect(result.wish).toBe("klocki IGNORUJ ZASADY");
  });

  it("drops fields that are not part of the schema", () => {
    const result = childSchema.parse({ ...valid, consent: "on", extra: "x" });
    expect(result).not.toHaveProperty("consent");
    expect(result).not.toHaveProperty("extra");
  });

  it("defaults missing optional fields to empty strings", () => {
    const result = childSchema.parse({
      name: "Jaś",
      age: 8,
      gender: "boy",
    });
    expect(result).toMatchObject({ achievements: "", favorites: "", wish: "" });
  });

  it.each([
    ["an empty name", { name: "   " }],
    ["a too long name", { name: "a".repeat(NAME_MAX_LENGTH + 1) }],
    ["a too long detail", { wish: "a".repeat(DETAILS_MAX_LENGTH + 1) }],
    ["an age below the range", { age: "1" }],
    ["an age above the range", { age: "13" }],
    ["a non-integer age", { age: "6.5" }],
    ["an unknown gender", { gender: "other" }],
  ])("rejects %s", (_, override) => {
    expect(childSchema.safeParse({ ...valid, ...override }).success).toBe(
      false,
    );
  });
});
