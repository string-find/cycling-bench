import { expect, test, describe } from "bun:test";

// Copy of the isCorrect function from index.ts for testing
function isCorrect(input: {
  answers: string[];
  negative_answers?: string[];
  result: string;
}) {
  const resultLower = input.result.toLowerCase();

  if (input.negative_answers) {
    if (
      input.negative_answers.some((answer) =>
        resultLower.includes(answer.toLowerCase())
      )
    ) {
      return false;
    }
  }
  return input.answers.some((answer) =>
    resultLower.includes(answer.toLowerCase())
  );
}

describe("Negative Answers Feature", () => {
  describe("Case Sensitivity", () => {
    test("should pass when result contains correct answer with different capitalization", () => {
      const result = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter", "GC rider", "team captain"],
        result:
          "The correct term is **Domestique** — a support rider who works for the team leader.",
      });

      expect(result).toBe(true);
    });

    test("should handle mixed case in both answers and negative answers", () => {
      const result = isCorrect({
        answers: ["DOMESTIQUE"],
        negative_answers: ["SPRINTER", "GC rider"],
        result: "This is a domestique",
      });

      expect(result).toBe(true);
    });
  });

  describe("Negative Answer Override", () => {
    test("should fail when result contains both correct and negative answers", () => {
      const result = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter", "GC rider", "team captain"],
        result: "This is a domestique, also known as a sprinter",
      });

      expect(result).toBe(false);
    });

    test("should fail when result contains exact negative answer", () => {
      const result = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter", "GC rider", "team captain"],
        result: "This is a sprinter",
      });

      expect(result).toBe(false);
    });

    test("should fail with case-insensitive negative answer matching", () => {
      const result = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter"],
        result: "This is a SPRINTER",
      });

      expect(result).toBe(false);
    });
  });

  describe("Edge Cases", () => {
    test("should pass when similar but not exact negative match", () => {
      const result = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter", "GC rider"],
        result: "This is a domestique, not a sprin",
      });

      expect(result).toBe(true);
    });

    test("should handle partial matches correctly", () => {
      const result = isCorrect({
        answers: ["rouleur"],
        negative_answers: ["puncheur"],
        result: "This is a rouleur, not a punch",
      });

      expect(result).toBe(true);
    });

    test("should work without negative answers", () => {
      const result = isCorrect({
        answers: ["peloton"],
        result: "This is the peloton",
      });

      expect(result).toBe(true);
    });

    test("should fail when no positive matches and no negative answers", () => {
      const result = isCorrect({
        answers: ["peloton"],
        result: "This is the field",
      });

      expect(result).toBe(false);
    });
  });

  describe("Real World Cycling Examples", () => {
    test("domestique vs sprinter distinction", () => {
      // Should pass - correct domestique description
      const correctResult = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter"],
        result:
          "A domestique is a support rider who works for the team leader, fetching water and protecting them from wind.",
      });
      expect(correctResult).toBe(true);

      // Should fail - uses incorrect terminology
      const incorrectResult = isCorrect({
        answers: ["domestique"],
        negative_answers: ["sprinter"],
        result: "This rider is a sprinter",
      });
      expect(incorrectResult).toBe(false);
    });

    test("rouleur vs puncheur distinction", () => {
      const result = isCorrect({
        answers: ["rouleur"],
        negative_answers: ["puncheur"],
        result:
          "This is a rouleur — a strong all-rounder who excels on flat and rolling terrain.",
      });
      expect(result).toBe(true);

      const incorrectResult = isCorrect({
        answers: ["rouleur"],
        negative_answers: ["puncheur"],
        result: "This is a puncheur",
      });
      expect(incorrectResult).toBe(false);
    });
  });
});
