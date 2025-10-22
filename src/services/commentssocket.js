import { ref } from "vue";

export let comments = ref([]);
export let commentsHeader = ref({});

let commentsSocket = null;
let lastCommentId = null;

export function openCommentsSocket(videoId, sortBy) {
    // Create WebSocket connection.
    commentsSocket = new WebSocket("ws://localhost:3000");

    // Connection opened
    commentsSocket.addEventListener("open", (event) => {
        commentsSocket.send(
            JSON.stringify({
                event: "initial_comments",
                videoId: videoId,
                sortBy: sortBy,
            }),
        );
    });

    // Listen for messages
    commentsSocket.addEventListener("message", (event) => {
        let data = JSON.parse(event.data);
        if (data.event === "initial_comments") {
            console.log(data.comments);
            comments.value = data.comments.contents;
            commentsHeader.value = data.comments.header;

            lastCommentId = data.comments.contents.at(-1).comment.comment_id;
        }
    });

    commentsSocket.addEventListener("close", (event) => {
        commentsSocket = null;
        lastCommentId = null;

        comments = ref([]);
        commentsHeader = ref({});
    });
}

export function closeCommentsSocket() {
    commentsSocket.close();
}
