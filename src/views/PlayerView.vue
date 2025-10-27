<script setup>
import Player from "@/components/Player/PlayerFrame/PlayerFrame.vue";
// import PlayerBackground from "@/components/Player/PlayerBackground/PlayerBackground.vue";
// import PlayerControls from "@/components/Player/PlayerControls/PlayerControls.vue";
import Playlist from "@/components/Player/Playlist/Playlist.vue";
import Comments from "@/components/Player/Comments/Comments.vue";
import MainSidebar from "@/components/MainSidebar/MainSidebar.vue";

import { ref } from "vue";

let videoMode = ref(true);
</script>

<template>
    <div class="container">
        <MainSidebar></MainSidebar>
        <div class="player-cont">
            <div class="frame-cont">
                <Player v-show="videoMode"></Player>
                <!-- <PlayerBackground v-if="!videoMode"></PlayerBackground> -->
                <!-- <PlayerControls></PlayerControls> -->
            </div>
            <Comments></Comments>
        </div>
        <Playlist class="playlist"></Playlist>
    </div>
</template>

<style scoped>
.container {
    display: flex;
    /* flex-wrap: wrap; */
    flex-direction: row;
    justify-content: end;
}

.player-cont {
    display: flex;
    flex-direction: column;
    overflow: scroll;
}

.frame-cont {
    /* display: flex; */
    /* flex-direction: column; */
    /* width: 100%; */
    /**/
    /* justify-content: space-between; */
}
</style>
