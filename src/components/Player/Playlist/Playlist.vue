<script setup>
import { computed, ref, watch } from "vue";
import VideoList from "./VideoList.vue";
import PlaylistControls from "./PlaylistControls.vue";

import fuzzysort from "fuzzysort";

import {
    sortedVideos,
    selectedSort,
    changeVideo,
    randomizeList,
    shuffleOn,
    loopState,
} from "./playlist";

//This is meant to be purely for UI, so for example the searched videos order shouldnt affect the next video being played

//-------------UI Vars-------------
let searchText = ref("");
let panelIsVisible = ref(false);

//------------------Searching------------------
let debouncedSearch = ref("");
let searchTimeout = null;
watch(searchText, () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        debouncedSearch.value = searchText.value;
    }, 50);
});

const searchedVideos = computed(() => {
    if (sortedVideos.value.length < 1) return sortedVideos.value;
    if (!debouncedSearch.value) return sortedVideos.value;

    let results = fuzzysort.go(debouncedSearch.value, sortedVideos.value, {
        keys: ["title.text", "author.name"],
        threshold: 0.3,
        all: true,
    });

    let searched = [];
    results.forEach((r) => {
        searched.push(r.obj);
    });

    return searched;
});
</script>

<template>
    <div id="container">
        <!-- NOTE For future reference, styles don't cascade when scoped, but you can still style the root element of child components (but must use ID or Class for some reason) -->
        <PlaylistControls
            v-model:selected-sort="selectedSort"
            v-model:shuffle-on="shuffleOn"
            v-model:search-text="searchText"
            v-model:loop-state="loopState"
            @randomize-list="randomizeList()"
        ></PlaylistControls>

        <VideoList
            @video-change="
                (change) => {
                    changeVideo(change.id);
                }
            "
            class="vids"
            :videos="searchedVideos"
        ></VideoList>
    </div>
</template>

<style scoped>
#container {
    width: 33vw;
    height: 100vh;
    border-left: solid 1px rgb(255 255 255 / 40%);
}
.vids {
    width: 33vw;
}
</style>
