<script setup>
import FlowbitePlusOutline from "~icons/flowbite/plus-outline?width=24px&height=24px";
import Popup from "../Popup/Popup.vue";
import { ref } from "vue";

let open = ref(false);
let input = defineModel();

let playlists = ref([]);
if (!localStorage.getItem("playlists"))
    localStorage.setItem("playlists", JSON.stringify(playlists.value));
playlists.value = JSON.parse(localStorage.getItem("playlists"));

let errors = ref([]);

function addPlaylist() {
    errors.value = [];

    if (!isValidUrl()) return;
    let url = new URL(input.value);
    let id = url.searchParams.get("list");

    let storage = localStorage.getItem("playlists");
    if (storage) playlists.value = JSON.parse(storage);

    if (playlists.value.includes(id)) {
        errors.value.push("Playlist was already added");
        return;
    }

    playlists.value.push(id);
    localStorage.setItem("playlists", JSON.stringify(playlists.value));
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
            <input v-model.trim="input" placeholder="Paste playlist URL" />
            <button @click="addPlaylist">Add playlist</button>
            <ul>
                <li v-for="error in errors" class="error">{{ error }}</li>
            </ul>
        </Popup>

        <ul>
            <li v-for="playlist in playlists">
                {{ playlist }}
            </li>
        </ul>
    </div>
</template>

<style lang="css" scoped>
.sidebar-cont {
    display: flex;
    flex-direction: column;
    min-width: 15vw;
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
</style>
