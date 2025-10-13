//TODO - Improve scrolling so it's not so annoying (Smooth scrolling? Or maybe a "virtual page"
scroller of sorts, that makes sure to show at least X elements per page)
<script setup>
import ScrollList from "@/components/ScrollList/ScrollList.vue";
import { ref, watch } from "vue";

//Props are already reactive
const props = defineProps({
    videos: Array,
    containerHeight: { type: String, required: true, default: "90vh" },
    videosInView: { type: Number, required: true, default: 6 },
});

let scrollToTop = ref(false);
// const { randomizeCounter } = useRandomizeCounter();
//
// watch(randomizeCounter, () => {
//     scrollToTop.value = true;
// });
</script>

<template>
    <ScrollList
        class="container"
        :horizontal-scrolling="false"
        :scroll-speed="300"
        v-model="scrollToTop"
    >
        <!-- Using v-bind to specify this is a JS expression rather than a string -->
        <div
            class="style-cont"
            v-for="(video, index) in props.videos"
            @click="$emit('videoChange', { id: video.id })"
            :key="video.id"
        >
            <article>
                <p class="index">{{ index + 1 }}</p>
                <img class="thumbnail" :src="video.thumbnails[2].url" :alt="video.name" />
                <div class="video-text">
                    <p class="title">{{ video.title.text }}</p>
                    <p class="author">{{ video.author.name }}</p>
                </div>
            </article>
        </div>
    </ScrollList>
</template>

<style scoped>
.list-enter-active,
.list-leave-active {
    transition: transform 0.5s ease;
}

.list-enter-from,
.list-leave-to {
    transform: translateX(200%);
}

/* ensure leaving items are taken out of layout flow so that moving
   animations can be calculated correctly. */
.list-leave-active {
    position: absolute;
}
.container {
    --videos-in-view: v-bind("props.videosInView");
    --container-height: v-bind("props.containerHeight");
    height: var(--container-height);
    min-width: 100%;
    padding-left: 1rem;
}

.style-cont {
    --item-margin: 0.5rem;

    margin-bottom: var(--item-margin);
    padding-right: 0.5rem;
    scroll-snap-align: start;
    scroll-margin-top: var(--item-margin);

    cursor: pointer;
}
.style-cont:first-child {
    margin-top: var(--item-margin);
}

article {
    --article-anim-duration: 0.2s;
    --article-anim-return: 0.3s;
    display: flex;

    min-height: calc(
        var(--container-height) / var(--videos-in-view) - var(--item-margin) -
            (var(--item-margin) / var(--videos-in-view))
    );
    max-height: calc(
        var(--container-height) / var(--videos-in-view) - var(--item-margin) -
            (var(--item-margin) / var(--videos-in-view))
    );

    position: relative;

    transition: transform var(--article-anim-return);
    /* will-change is used here to "move to the gpu" since this fixes some of the elements snapping oddly in place in firefox (Disable and look at the thumbnails)*/
    will-change: transform;
    content-visibility: auto;
}
article:hover {
    transform: translateX(-1rem);
    transition: transform var(--article-anim-duration);
}

article::after {
    min-width: 120%;
    height: 100%;
    display: block;
    content: "";
    position: absolute;
    z-index: -1;

    background-color: #ff0033;

    transform: translate(110%);
    transition: transform var(--article-anim-return);
    will-change: transform;
}
article:hover::after {
    transform: translate(0%);
    transition: transform var(--article-anim-duration);
}

.index {
    color: white;
    align-self: center;
    text-align: center;
    width: 4ch;
    margin-right: 0.5rem;
    flex-shrink: 0;
}

.video-text {
    display: flex;
    flex-direction: column;
    line-height: 1;
}
.title {
    color: white;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.author {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;

    margin-top: 0.4rem;
}

/* Dividing by 7 to spread the first top margin across all images */
.thumbnail {
    min-height: calc(
        var(--container-height) / var(--videos-in-view) - var(--item-margin) -
            (var(--item-margin) / var(--videos-in-view))
    );
    max-height: calc(
        var(--container-height) / var(--videos-in-view) - var(--item-margin) -
            (var(--item-margin) / var(--videos-in-view))
    );
    margin-right: 0.5rem;
}
</style>
