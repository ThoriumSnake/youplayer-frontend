<script setup>
import FlowbitePlusOutline from "~icons/flowbite/plus-outline?width=24px&height=24px";
import Popup from "../Popup/Popup.vue";
import { ref } from "vue";

let open = ref(false);

function addPlaylist() {}
</script>

<template>
    <div class="sidebar-cont">
        <button @click="open = true" class="button-cont">
            <FlowbitePlusOutline class="icon"></FlowbitePlusOutline>
            <span class="add">Add playlist</span>
        </button>

        <Popup v-model="open" height="50vh" width="28vw" class="popup"></Popup>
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
    position: relative;
    left: 100%;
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
</style>
