<script setup>
//TODO  weird bug where playlists are out of order?? seems like the parsed localstorage array is
//not in order for some reason
//TODO Do that socket thing but with the playlist lol
//TODO Add an error when the playlist doesn't exist or is private

import FlowbitePlusOutline from "~icons/flowbite/plus-outline?width=24px&height=24px";
import Popup from "../Popup/Popup.vue";

import { getPlaylistInfo } from "@/services/playlist-requests";
import { changePlaylist } from "@/services/playlist";
import { ref } from "vue";

let open = ref(false);
let input = defineModel();
let errors = ref([]);

//Initial localstorage fetch for displaying
let playlistIds = ref([]);
if (!localStorage.getItem("playlists"))
    localStorage.setItem("playlists", JSON.stringify(playlistIds.value));
playlistIds.value = JSON.parse(localStorage.getItem("playlists"));

let playlistsInfo = ref([]);
//NOTE  Accessing by index instead of pushing because forEach doesn't wait for promises to end
//https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises#composition
playlistIds.value.forEach(async (id, index) => {
    playlistsInfo.value[index] = { data: null, id: id };
    playlistsInfo.value[index].data = await getPlaylistInfo(id);
});

console.log(playlistsInfo.value);

async function addPlaylist() {
    errors.value = [];

    if (!isValidUrl()) return;
    let url = new URL(input.value);
    let id = url.searchParams.get("list");

    if (playlistIds.value.includes(id)) {
        errors.value.push("Playlist was already added");
        return;
    }

    playlistIds.value.push(id);
    playlistsInfo.value.push(await getPlaylistInfo(id));
    localStorage.setItem("playlists", JSON.stringify(playlistIds.value));
}

function isValidUrl() {
    let url;
    try {
        console.log(input.value);
        url = new URL(input.value);
        if (!url.searchParams.get("list")) {
            errors.value.push("URL doesn't have a youtube playlist ID");
            return false;
        }
    } catch (error) {
        if (error instanceof TypeError) errors.value.push("URL is not valid");
        return false;
    }
    return true;
}
</script>

<template>
    <div class="sidebar-cont">
        <button @click="open = true" class="button-cont">
            <FlowbitePlusOutline class="icon"></FlowbitePlusOutline>
            <span class="add">Add playlist</span>
        </button>

        <Popup v-model="open" height="50vh" width="28vw" class="popup">
            <h2>Add a playlist</h2>
            <input
                @click="$event.target.select()"
                v-model.trim="input"
                placeholder="Paste playlist URL"
            />
            <button @click="addPlaylist">Add playlist</button>
            <ul>
                <li v-for="error in errors" class="error">{{ error }}</li>
            </ul>
        </Popup>

        <ul class="playlists">
            <li
                class="pl-container"
                v-for="playlist in playlistsInfo"
                :key="playlist.id"
                @click="changePlaylist(playlist.id)"
            >
                <!-- Using template to skip rendering if the playlist's promise isn't done yet -->
                <template v-if="playlist.data">
                    <div
                        class="thumb"
                        :style="{ backgroundImage: 'url(' + playlist.data.thumbnails[0].url + ')' }"
                    ></div>
                    <div class="pl-text">
                        <h2 class="title">{{ playlist.data.title }}</h2>
                        <p class="author">{{ playlist.data.author.name }}</p>
                    </div></template
                >
            </li>
        </ul>
    </div>
</template>

<style lang="css" scoped>
.sidebar-cont {
    display: flex;
    flex-direction: column;
    min-width: 15vw;
    max-width: 15vw;
    border-right: 1px solid rgb(255 255 255 / 5%);

    align-items: center;
}

.popup {
    left: 15%;
}

.button-cont {
    cursor: pointer;
    border: 1px;
    background-color: #181818;
    border-radius: 30px;
    margin-top: 1rem;
    width: 90%;
    height: 2rem;

    display: flex;
    justify-content: center;
    align-items: center;
}
.button-cont:hover {
    background-color: rgb(200 200 200 / 15%);
}
.button-cont:active {
    background-color: rgb(200 200 200 / 25%);
}

.icon {
    color: white;
}

.add {
    border: none;
    background-color: transparent;
    font-size: 1rem;
    color: white;

    cursor: pointer;
}

.error {
    color: red;
}

.playlists {
    list-style: none;
    margin-top: 1rem;
    padding: 0;
    min-width: 100%;

    max-height: 100vh;
    overflow: auto;
}

.pl-container {
    /* padding-left: 0.5rem; */
    display: flex;
    flex-direction: column;
    margin-bottom: 1rem;
    align-items: center;
}

.pl-text {
    min-width: 90%;
    max-width: 90%;
    /* padding: 0.3rem 0.5rem 0.5rem 0.5rem; */
    margin-top: 0.3rem;
    text-align: start;
}
.title {
    font-size: 0.9rem;
    font-weight: bold;
    color: white;
    cursor: pointer;
}
.title:hover {
    color: #c3c3c3;
}
.author {
    font-size: 0.8rem;
}

.thumb {
    max-width: 90%;
    min-width: 90%;
    /* Weird ahh aspect ratio, it's basically 16/9 */
    aspect-ratio: 84 / 47;
    background-size: cover;
    border-radius: 0.5rem;
    cursor: pointer;
}
.thumb:hover {
    background-color: rgb(255 255 255 / 50%);
    background-blend-mode: screen;
    transition: background-color 0.1s;
}
</style>
