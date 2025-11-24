/*NOTE  I have no idea why, but it seems the API only lets you get a limited amount of comments from each video. If you go on youtube and count how many comments there actually are on the page, it'll match what you get from the API. So this is a youtube thing that they do for some reason. Maybe the YT Data API doesn't do this, idk. Could be some sort of rate limiting type thing.*/

const SERVER_URL = import.meta.env.VITE_SERVER_URL;
import { io } from "socket.io-client";
import { ref } from "vue";

export let comments = ref([]);
export let commentsHeader = ref({});

export let unavailable = ref(false);
export let canGetContinuation = false;

//NOTE  Because of retry ALL emits from the client must be acknowledged by the server
const socket = io(SERVER_URL, { retries: 3, ackTimeout: 10000, reconnectionDelay: 5000 });

const errorTypes = Object.freeze({
    NO_CONTENT: 0,
    COMMENTS_OBJECT_FAILURE: 1,
    CONTINUATION_FAILURE: 2,
});

socket.on("connect", () => {
    console.log(socket.id);
});

//These are just the socket events, I put them inside functions so they're awaitable. That makes them easier to test and slightly less prone to failure
function addListenerInitalComments(resolve) {
    socket.on("initial_comments", (response, acknowledgement) => {
        console.log(response);
        comments.value = response.contents;
        commentsHeader.value = response.header;
        canGetContinuation = response.hasContinuation;

        acknowledgement();
        resolve();
        //Do this or the event will be handled multiple times
        socket.off("initial_comments");
    });
}

function addListenerContinuationComments(resolve) {
    socket.on("continuation_comments", (response, acknowledgement) => {
        console.log(response);
        comments.value = comments.value.concat(response.contents);
        canGetContinuation = response.hasContinuation;
        acknowledgement();
        resolve();
        //Do this or the event will be handled multiple times
        socket.off("continuation_comments");
    });
}

socket.on("comments_error", (response) => {
    console.error(response);
    if (response.code === errorTypes.NO_CONTENT) unavailable.value = true;
});

export function updateComments(videoId, sortBy) {
    canGetContinuation = false;
    comments.value = [];
    commentsHeader.value = {};
    unavailable.value = false;

    socket.emit("request_comments", videoId, sortBy);

    return new Promise((resolve) => {
        addListenerInitalComments(resolve);
    });
}

export function getContinuation() {
    if (canGetContinuation) {
        socket.emit("request_continuation");

        return new Promise((resolve) => {
            addListenerContinuationComments(resolve);
        });
    }
}
