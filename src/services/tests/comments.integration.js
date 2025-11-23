//TODO  Test: check whether server acknowledges all client emits properly (so it doesn't resend emits)
//TODO  Test: initial comments returns 20 comments from specific video and if all comment ids are different
//TODO  Test: video change returns 20 comments from specific video, all ids are different and ids
//from original video are also different
//TODO  Test: Continuation returns 20 comments from specific video, all ids are different and ids
//from original comments are also different
//TODO  Test: quick chain of comment continuations?
import { updateComments, getContinuation, comments, disconnectComments } from "../comments";
import { describe, it, expect } from "vitest";

function timeout(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("Comments Socket.IO integration", () => {
    it("Continuation chain", async () => {
        updateComments("jNQXAC9IVRw", "TOP_COMMENTS");
        getContinuation();
        await timeout(2000);
        expect(comments.value).toHaveLength(40);
    });

    it("Empty comments", async () => {
        updateComments("mvKcGAF8u_M", "TOP_COMMENTS");
        await timeout(2000);
        expect(comments.value).toHaveLength(0);
    });
});
