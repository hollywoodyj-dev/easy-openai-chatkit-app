import { describe, expect, it } from "vitest";
import { isQuietCompletionUserMessage } from "@/lib/wisewave-quiet-completion-insight";

describe("BR-D1 quiet completion user detector", () => {
  it("matches Gate B quiet smoke shapes", () => {
    expect(
      isQuietCompletionUserMessage(
        "I think that's enough for now. I just want to leave it here."
      )
    ).toBe(true);
    expect(isQuietCompletionUserMessage("先这样吧，我想停在这里。")).toBe(true);
    expect(
      isQuietCompletionUserMessage("That's enough for now. I want to pause here.")
    ).toBe(true);
  });

  it("does not mark ordinary reflective turns as quiet", () => {
    expect(
      isQuietCompletionUserMessage(
        "When I talk with him I hear what he says, but I don't agree."
      )
    ).toBe(false);
    expect(
      isQuietCompletionUserMessage(
        "I guess I was hoping you'd help me see that distinction a little more clearly."
      )
    ).toBe(false);
  });
});
