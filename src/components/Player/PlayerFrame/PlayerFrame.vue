<script setup>
import { onMounted } from "vue";

//Can't add script on template
onMounted(() => {
    let playerScript = document.createElement("script");
    playerScript.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(playerScript);
});
</script>

<template>
    <div id="yt-iframe"></div>
</template>

<style>
#yt-iframe {
    min-width: 100%;
    /* min-height: calc(100% / (16 / 9)); */
    aspect-ratio: 16/9;
    height: auto;
}
</style>
