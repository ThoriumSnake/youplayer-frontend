import { ref, shallowRef, watch } from "vue";

import { player, playerState, playerReady } from "@/services/youtube-player";
import { sortList } from "@/services/list-sorter";
import * as requests from "@/services/playlist-requests";
import { getRandomInt } from "@/utils/math";

export {
    rawVideos,
    sortedVideos,
    currentVideo,
    shuffleOn,
    selectedSort,
    loopState,
    changeVideo,
    playNext,
    playPrev,
    randomizeList,
};
//-------------State-------------
let rawVideos = shallowRef([]);
let sortedVideos = shallowRef([]);

let currentVideo = ref(null);
let currentPlaylistId = null;
let currentIndexSorted = 0;
let currentId = null;

let shuffleOn = ref(false);
let selectedSort = ref("default");

const LoopState = Object.freeze({
    NoLoop: 0,
    LoopPLaylist: 1,
    LoopVideo: 2,
});
let loopState = ref(LoopState.NoLoop);

let playlistAbortController = null;
let playlistLoaded = false;

//Im searching for the index instead of returning it from the videoList because the videoList uses searchedVideos, so the index returned would be wrong
//NOTE: If for some reason this really needs to be optimized then you can include the original index within the element itself
function setStateFromCurrentId() {
    currentIndexSorted = sortedVideos.value.findIndex(
        (el) => el.id === currentId,
    );
    currentIndexSorted = currentIndexSorted < 0 ? 0 : currentIndexSorted;

    currentVideo.value = sortedVideos.value[currentIndexSorted];
}

function setStateFromCurrentIndex() {
    currentId = sortedVideos.value[currentIndexSorted].id;

    currentVideo.value = sortedVideos.value[currentIndexSorted];
}

//-------------Player-------------
export async function changePlaylist(id) {
    await fetchPlaylist(id);

    //Doing this in case you cancelled changing playlists by clicking back to the one you already were on
    if (id === currentPlaylistId) return;
    sortPlaylist();
    resetPlaylist();
    currentPlaylistId = id;
    player.cueVideoById(currentId);
}

async function fetchPlaylist(id) {
    if (!id) id = "PL-6C7uDhRJrcCoLEeL5ykSHXKN3SW34vK";

    //NOTE  The idea is to check if the function has been run before and wasn't finished
    if (!playlistLoaded && playlistAbortController) {
        playlistAbortController.abort();
        playlistLoaded = false;
        playlistAbortController = null;
        //Doing this in case you cancelled changing playlists by clicking back to the one you already were on
        if (id === currentPlaylistId) return;
    }

    playlistAbortController = new AbortController();
    playlistLoaded = false;

    let info = await requests.getPlaylistInfo(
        id,
        playlistAbortController.signal,
    );
    rawVideos.value = await requests.getPlaylist(
        id,
        playlistAbortController.signal,
    );

    playlistLoaded = true;
    playlistAbortController = null;
}
function resetPlaylist() {
    currentVideo.value = null;
    currentIndexSorted = 0;
    currentId = null;

    setStateFromCurrentIndex();
}

function playCurrentIndex() {
    player.loadVideoById(sortedVideos.value[currentIndexSorted].id);
}

function playNext() {
    if (shuffleOn.value)
        currentIndexSorted = getRandomInt(0, rawVideos.value.length - 1);
    else
        currentIndexSorted =
            currentIndexSorted + 1 < rawVideos.value.length
                ? currentIndexSorted + 1
                : 0;

    setStateFromCurrentIndex();
    playCurrentIndex();
}

function playPrev() {
    if (shuffleOn.value)
        currentIndexSorted = getRandomInt(0, rawVideos.value.length - 1);
    else
        currentIndexSorted =
            currentIndexSorted - 1 >= 0
                ? currentIndexSorted - 1
                : rawVideos.value.length - 1;

    setStateFromCurrentIndex();
    playCurrentIndex();
}

function changeVideo(id) {
    currentId = id;
    setStateFromCurrentId();
    player.loadVideoById(currentId);
}

//Load first video
//Doing this to make sure the player is loaded before using it
watch(
    playerReady,
    async (state) => {
        if (state) {
            await fetchPlaylist();
            console.log(rawVideos.value);
            //NOTE: After the playlist is fetched, the watcher for sorting the playlist is triggered, otherwise sortedVideos is empty. Alternative would be to run sortPlaylist right here, but that would sort the playlist twice.

            sortPlaylist();
            setStateFromCurrentIndex();
            player.cueVideoById(currentId);
        }
    },
    { immediate: true },
);

//Load next video
watch(playerState, (state) => {
    if (state !== YT.PlayerState.ENDED) return;
    if (loopState.value === LoopState.LoopVideo) {
        player.seekTo(0);
        player.playVideo();
        return;
    }

    if (shuffleOn.value) {
        currentIndexSorted = getRandomInt(0, rawVideos.value.length - 1);
        setStateFromCurrentIndex();
        playCurrentIndex();
        return;
    }

    let newIndex = currentIndexSorted + 1;

    if (
        newIndex >= rawVideos.value.length &&
        loopState.value === LoopState.LoopPLaylist
    ) {
        currentIndexSorted = 0;
        setStateFromCurrentIndex();
        playCurrentIndex();
        return;
    }

    if (newIndex < rawVideos.value.length) {
        currentIndexSorted = newIndex;
        setStateFromCurrentIndex();
        playCurrentIndex();
        console.log("curin " + currentIndexSorted);
    }

    //Aborting if new index is too big, doing this to stop at last video
    if (newIndex >= rawVideos.value.length) return;
});

//-------------Sorting-------------
function sortPlaylist() {
    sortedVideos.value = sortList(selectedSort.value, rawVideos.value);
    setStateFromCurrentId();
    console.log(`id: ${currentId}`);
    console.log(`index: ${currentIndexSorted}`);
}

function randomizeList() {
    sortedVideos.value = sortList("random", rawVideos.value);
    setStateFromCurrentId();
    console.log(`id: ${currentId}`);
    console.log(`index: ${currentIndexSorted}`);
}

watch([selectedSort], () => {
    sortPlaylist();
});
