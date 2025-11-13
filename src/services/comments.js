const SERVER_URL = import.meta.env.VITE_SERVER_URL;
import { io } from "https://cdn.socket.io/4.8.1/socket.io.esm.min.js";
import { ref } from "vue";

export let comments = ref([]);
export let commentsHeader = ref({});

let lastCommentId = null;
export let canGetContinuation = false;

const socket = io(SERVER_URL, { retries: 3, ackTimeout: 10000, reconnectionDelay: 5000 });

socket.on("connect", () => {
    console.log(socket.id);
});

socket.on("initial_comments", (response, acknowledgement) => {
    console.log(response);
    comments.value = response.contents;
    commentsHeader.value = response.header;

    lastCommentId = response.contents.at(-1).comment.comment_id;
    canGetContinuation = response.has_continuation;

    acknowledgement();
});

socket.on("continuation_comments", (response) => {
    console.log(response);
    comments.value = comments.value.concat(response.contents);
    lastCommentId = response.contents.at(-1).comment.comment_id;
    canGetContinuation = data.has_continuation;
});

export function updateComments(videoId, sortBy) {
    lastCommentId = null;
    canGetContinuation = false;
    comments.value = [];
    commentsHeader.value = {};

    socket.emit("initial_comments", videoId, sortBy);
}

export function getContinuation() {
    if (canGetContinuation) socket.emit("continuation_comments");
}
