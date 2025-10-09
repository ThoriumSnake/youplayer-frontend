import { ref } from "vue";

let player;
let playerReady = ref(false);
let playerState = ref(-1);
let previousPlayerState = ref(null);

function onYouTubeIframeAPIReady() {
    player = new YT.Player("yt-iframe", {
        height: "390",
        width: "640",
        playerVars: {
            playsinline: 1,
        },
        events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange,
        },
    });
}

function onPlayerReady(event) {
    playerReady.value = true;
}

function onPlayerStateChange(event) {
    previousPlayerState.value = playerState.value;
    playerState.value = event.data;
    console.log(`previous: ${previousPlayerState.value}`);
    console.log(playerState.value);
}

export { player, playerState, previousPlayerState, playerReady, onYouTubeIframeAPIReady };
