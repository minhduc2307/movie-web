import { describe, expect, it } from "vitest";
import { upsertChatBubble } from "./chatBubbles";

describe("upsertChatBubble", () => {
    it("groups consecutive messages from the same sender within window", () => {
        const first = upsertChatBubble([], { id: "1", uid: "u1", name: "An", text: "Hi" }, 1000);
        const second = upsertChatBubble(first, { id: "2", uid: "u1", name: "An", text: "Hay qua" }, 3000);

        expect(second).toHaveLength(1);
        expect(second[0].text).toBe("Hi\nHay qua");
        expect(second[0].count).toBe(2);
    });

    it("caps visible bubbles to maximum limit", () => {
        let list = [];
        list = upsertChatBubble(list, { id: "1", uid: "u1", name: "A", text: "m1" }, 1000);
        list = upsertChatBubble(list, { id: "2", uid: "u2", name: "B", text: "m2" }, 2000);
        list = upsertChatBubble(list, { id: "3", uid: "u3", name: "C", text: "m3" }, 3000);
        list = upsertChatBubble(list, { id: "4", uid: "u4", name: "D", text: "m4" }, 4000);

        expect(list).toHaveLength(3);
        expect(list.map((item) => item.id)).toEqual(["2", "3", "4"]);
    });
});
