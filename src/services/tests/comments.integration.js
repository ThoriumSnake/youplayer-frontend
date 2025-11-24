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
    it("Continuation chain and uniqueness", async () => {
        await updateComments("jNQXAC9IVRw", "TOP_COMMENTS");
        await getContinuation();
        await getContinuation();
        await getContinuation();

        expect(comments.value).toSatisfy(() => {
            //If any of the ids are not unique they will not be added to the set
            let uniqueComments = new Set(
                new Map(comments.value.map((obj) => [`${obj.comment.comment_id}`, obj])),
            );
            return uniqueComments.size === 80;
        });
    }, 10000);

    it("Empty comments", async () => {
        await updateComments("mvKcGAF8u_M", "TOP_COMMENTS");
        await getContinuation();
        expect(comments.value).toHaveLength(0);
    });

    it("Video switch", async () => {
        await updateComments("jNQXAC9IVRw", "TOP_COMMENTS");
        await getContinuation();
        await getContinuation();
        await getContinuation();
        expect(comments.value).toHaveLength(80);
        let firstComments = new Set(
            new Map(comments.value.map((obj) => [`${obj.comment.comment_id}`, obj])),
        );

        await updateComments("9bZkp7q19f0", "TOP_COMMENTS");
        await getContinuation();
        expect(comments.value).toHaveLength(40);
        let secondComments = new Set(
            new Map(comments.value.map((obj) => [`${obj.comment.comment_id}`, obj])),
        );

        let uniqueComments = firstComments.union(secondComments);
        expect(uniqueComments).toSatisfy(() => uniqueComments.size === 120);
    }, 10000);
});
