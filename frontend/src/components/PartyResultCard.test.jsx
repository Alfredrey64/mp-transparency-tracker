import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PartyResultCard from "./PartyResultCard";
import { QUIZ_PARTIES, QUESTIONS, scoreQuiz } from "../data/partyMatchQuiz";

const green = QUIZ_PARTIES.find((p) => p.key === "green");
const agreeingWithGreens = () => Object.fromEntries(QUESTIONS.map((q) => [q.id, q.positions.green]));

describe("the quiz result card", () => {
  it("shows the closest party with its leader, its match and where you agree", () => {
    const results = scoreQuiz(agreeingWithGreens(), [], null);
    expect(results[0].key).toBe(green.key);
    const html = renderToStaticMarkup(<PartyResultCard results={results} answers={agreeingWithGreens()} onCompare={() => {}} />);
    expect(html).toContain("Your closest match");
    expect(html).toContain("Green Party");
    expect(html).toContain("Leader: ");
    expect(html).toContain("match with your answers");
    expect(html).toContain("Where you agree");
    expect(html).not.toContain("Where you differ");
    expect(html).toContain("what Green Party promised");
    expect(html).toContain("#/parties");
  });

  it("names other parties on your side where you differ", () => {
    // Go against the Greens on one statement where another party takes the opposite side.
    const q = QUESTIONS.find((x) => x.positions.green !== 0 && x.positions.conservative * x.positions.green < 0);
    const answers = { ...agreeingWithGreens(), [q.id]: q.positions.conservative };
    const html = renderToStaticMarkup(<PartyResultCard results={scoreQuiz(answers, [], null)} answers={answers} onCompare={() => {}} />);
    expect(html).toContain("Where you differ");
    expect(html).toContain("On your side:");
    expect(html).toContain("Parties on your side where you differ");
    expect(html).toContain("Conservative");
  });
});
