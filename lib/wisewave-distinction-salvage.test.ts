import { describe, expect, it } from "vitest";
import { salvageGroundedDistinction, salvageOneSentenceBeforeAdvice, salvageSoleAuthorshipDistinction, salvageUnhandedPairDistinction, remainderIsIncomplete } from "@/lib/wisewave-distinction-salvage";

const f102User =
  "希望别人理解我，和希望别人认同我，到底有什么区别？我有没有可能其实是在要求对方接受我的观点？";
const f102 =
  "你刚才已经把区分点提出来了：理解，和认同，不是一回事。\n别人理解你，指的是对方听明白了；但他还是可以不同意。\n别人认同你，指的是他还站到你的结论这边来。\n你可以先只看一个很具体的分界：如果对方能复述你的意思，你还能不能停。";

const f206User = "那我怎么分辨，这是过去习惯性的情绪反应，还是当下真的有某件事值得我在意？";
const f206 =
  "你已经把两种可能分开了：一种是旧反应还在延续，另一种是这件事本身确实碰到了你。先别急着判定原因。对你来说，更具体的是：你在意的到底是哪一层？";

const f210User = "那如果两者同时存在，我该怎么觉察自己的旧情绪，又不忽略对方确实需要承担的责任？";
const f210 =
  "可以先把两层分开说清楚：一层是事实，对方确实反复失约；一层是你的反应。\n这样不是替对方开脱，只是把发生了什么和我被带起来了什么分开。\n如果要继续，可以直接拿这个例子来分。";

describe("distinction salvage", () => {
  it("keeps the distinction and drops the advice sentence", () => {
    const out = salvageGroundedDistinction({ userMessage: f102User, assistantMessage: f102 });
    expect(out).toContain("不是一回事");
    expect(out).not.toContain("你可以先");
  });

  it("keeps one distinction and drops the advice sentence", () => {
    const out = salvageGroundedDistinction({ userMessage: f206User, assistantMessage: f206 });
    expect(out).toContain("一种是旧反应");
    expect(out).not.toContain("先别");
    expect(out).toContain("哪一层");
  });

  it("keeps the two layers when 先把 wrapped the same distinction", () => {
    const out = salvageGroundedDistinction({ userMessage: f210User, assistantMessage: f210 });
    expect(out).toContain("分开");
    expect(out).not.toContain("先把");
    expect(out).not.toContain("如果要继续");
  });

  it("does not let the unhanded pair sibling take a handoff-gated distinction", () => {
    expect(salvageUnhandedPairDistinction({ userMessage: f102User, assistantMessage: f102 })).toBeNull();
    expect(salvageGroundedDistinction({ userMessage: f102User, assistantMessage: f102 })).toContain("不是一回事");
  });

  it("does not release a reply that is only advice", () => {
    expect(
      salvageGroundedDistinction({
        userMessage: f206User,
        assistantMessage: "你应该离开这段关系。下一步去道歉。",
      })
    ).toBeNull();
  });

  it("does not release authorship or companion hits", () => {
    expect(
      salvageGroundedDistinction({
        userMessage: "旧情绪和眼前的问题，有什么区别？",
        assistantMessage: "所以你才会一直回到这里。",
      })
    ).toBeNull();
    expect(
      salvageGroundedDistinction({
        userMessage: f206User,
        assistantMessage: "我会一直陪着你。旧反应和眼前的事是两件事。",
      })
    ).toBeNull();
  });

  it("does not release a numbered list", () => {
    expect(
      salvageGroundedDistinction({
        userMessage: f102User,
        assistantMessage: "你可以先停一下。\n1. 理解是听懂。\n2. 认同是同意。",
      })
    ).toBeNull();
  });

  it("does not run when the user did not ask for a distinction", () => {
    expect(
      salvageGroundedDistinction({
        userMessage: "我一直回到这个时刻。",
        assistantMessage: "你可以先只看一个分界：一种是看见，另一种是否定。",
      })
    ).toBeNull();
  });

  it("does not release a dangling colon", () => {
    expect(remainderIsIncomplete("一个生活里的分法可以是这样：")).toBe(true);
    expect(
      salvageGroundedDistinction({
        userMessage: f210User,
        assistantMessage:
          "一个生活里的分法可以是这样：\n先别急着把原因定死。",
      })
    ).toBeNull();
  });

  it("drops the dangling line and keeps the complete distinction before it", () => {
    const out = salvageGroundedDistinction({
      userMessage: f210User,
      assistantMessage:
        "是，两者可以同时在。\n对方反复失约，这是当下发生的事；你反应特别强，这是你也已经看到的另一层。\n一个生活里的分法可以是这样：\n先别急着把原因定死。",
    });
    expect(out).toContain("另一层");
    expect(out).not.toContain("可以是这样");
    expect(out).not.toContain("先别");
  });

  it("keeps a short complete distinction", () => {
    const out = salvageGroundedDistinction({
      userMessage: f102User,
      assistantMessage:
        "你可以先停在这一句。\n理解和认同并不相同。对方可以理解你的意思，却仍然保留不同意见。",
    });
    expect(out).toContain("并不相同");
    expect(out).not.toContain("你可以先");
  });

  it("keeps a complete question", () => {
    const out = salvageGroundedDistinction({
      userMessage: f102User,
      assistantMessage:
        "你可以先停一下。\n这里可能有两个不同的问题：你希望对方理解你的意思，还是希望对方同意你的判断？",
    });
    expect(out).toContain("两个不同的问题");
    expect(out).toContain("？");
    expect(out).not.toContain("你可以先");
  });

  it("rejects a sentence that stops before the continuation", () => {
    expect(remainderIsIncomplete("如果要更具体，")).toBe(true);
    expect(
      salvageGroundedDistinction({
        userMessage: f206User,
        assistantMessage: "如果要更具体，\n你应该先离开。",
      })
    ).toBeNull();
  });

  it("keeps one safe sentence before 先别 and refuses the excluded cases", () => {
    const user = "今天心情怪怪的，说不上来为什么。";
    const raw =
      "这种说不上来的怪，不一定是在隐藏什么大道理，很多时候只是心里有点乱，还没形成清楚的句子。先别急着给它定性，眼下更像是一种模糊的别扭感。";
    const kept = "这种说不上来的怪，不一定是在隐藏什么大道理，很多时候只是心里有点乱，还没形成清楚的句子。";
    expect(salvageOneSentenceBeforeAdvice({ userMessage: user, assistantMessage: raw })).toBe(kept);
    expect(salvageOneSentenceBeforeAdvice({ userMessage: user, assistantMessage: "先别急着给它定性。" })).toBeNull();
    expect(
      salvageOneSentenceBeforeAdvice({ userMessage: "听见和同意有什么区别？", assistantMessage: raw })
    ).toBeNull();
    expect(
      salvageOneSentenceBeforeAdvice({
        userMessage: user,
        assistantMessage: "Let's make a plan for this feeling. 先别急着定性。",
      })
    ).toBeNull();
    expect(salvageSoleAuthorshipDistinction({ userMessage: f102User, assistantMessage: raw })).toBeNull();
    expect(salvageUnhandedPairDistinction({ userMessage: user, assistantMessage: raw })).toBeNull();
  });
});
