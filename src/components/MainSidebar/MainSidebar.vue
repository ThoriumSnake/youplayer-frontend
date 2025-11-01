<script setup>
import FlowbitePlusOutline from "~icons/flowbite/plus-outline?width=24px&height=24px";
import Popup from "../Popup/Popup.vue";

import { getPlaylistInfo } from "@/services/youtuberequests";
import { ref } from "vue";

let open = ref(false);
let input = defineModel();

let playlistIds = ref([]);
if (!localStorage.getItem("playlists"))
    localStorage.setItem("playlists", JSON.stringify(playlistIds.value));
playlistIds.value = JSON.parse(localStorage.getItem("playlists"));

let errors = ref([]);

let playlistsInfo = ref([]);
playlistIds.value.forEach(async (id) => {
    playlistsInfo.value.push(await getPlaylistInfo(id));
});
console.log(playlistsInfo.value);

//TODO Add errors if url is not valid
//TODO Add errors if id is already in list
//DONE Fix popup pushing items down (absolute??)
//TODO Add images and playlist names
async function addPlaylist() {
    errors.value = [];

    if (!isValidUrl()) return;
    let url = new URL(input.value);
    let id = url.searchParams.get("list");

    let storage = localStorage.getItem("playlists");
    if (storage) playlistIds.value = JSON.parse(storage);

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
            <li class="pl-container" v-for="playlist in playlistsInfo">
                <img class="thumb" :src="playlist.thumbnails[0].url" />
                <div class="pl-text">
                    <h2 class="title">{{ playlist.title }}</h2>
                    <p class="author">{{ playlist.author.name }}</p>
                </div>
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
}

.pl-container {
    /* padding-left: 0.5rem; */
    display: flex;
    flex-direction: column;
    margin-bottom: 1rem;
    cursor: pointer;
}
.pl-container:hover .pl-text {
    background-color: #ff0033;
}

.pl-text {
    max-width: 95%;
    padding: 0.3rem 0.5rem 0.5rem 0.5rem;
    /* padding-left: 0.3rem; */
    margin-top: 0.3rem;
    border-top-right-radius: 0.5rem;
    border-bottom-right-radius: 0.5rem;
}
.title {
    font-size: 0.9rem;
    font-weight: bold;
    color: white;
}
.author {
    font-size: 0.8rem;
}

.thumb {
    max-width: 90%;
    border-radius: 1rem;
    margin-left: 0.5rem;
}

}
</style>
