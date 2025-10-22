<script setup>
import ScrollList from "@/components/ScrollList/ScrollList.vue";
import { ref, watch } from "vue";

import { openCommentsSocket, comments } from "@/services/commentssocket";
import { currentVideo } from "../Playlist/playlist";

//Open new socket for comments when video changes
//Total hack, i hate youtubei and i hate sockets
watch(currentVideo, (newVideo) => {
    openCommentsSocket(newVideo.id, "TOP_COMMENTS");
});

// watch(comments, (newComments) => {
//     comments.value = comments.contents;
//     comment_header = comments.header;
//     console.log(comments.value);
//
//     lastCommentId = comments.contents.at(-1).comment.comment_id;
//     console.log(lastCommentId);
// });

async function loadCommentsContinuation() {
    if (!lastCommentId) return;

    let continuation = await getCommentsContinuation(currentVideo.value.id, lastCommentId);
    console.log(continuation);

    comments.value = comments.value.concat(continuation.contents);
    console.log(comments);
}
</script>

<template>
    <ol class="container" :horizontal-scrolling="false" :scroll-speed="200">
        <!-- Using v-bind to specify this is a JS expression rather than a string -->
        <div
            class="style-cont"
            v-for="comment_holder in comments"
            :key="comment_holder.comment.comment_id"
        >
            <article>
                <div class="comment-text">
                    <p class="author">{{ comment_holder.comment.author.name }}</p>
                    <p class="text">{{ comment_holder.comment.content.text }}</p>
                </div>
            </article>
        </div>

        <button v-if="lastCommentId" @click="loadCommentsContinuation">Load more comments</button>
    </ol>
</template>

<style scoped>
.container {
    flex-wrap: wrap;
    margin: 0;
    /* This is a total hack to get it to scroll (since this is not the last element in the document lmao) */
    height: 0;
}

.style-cont {
    margin: 0;
    margin-top: 1rem;
    flex: 0 0 100%;
}
/* .list-enter-active, */
/* .list-leave-active { */
/*     transition: transform 0.5s ease; */
/* } */
/**/
/* .list-enter-from, */
/* .list-leave-to { */
/*     transform: translateX(200%); */
/* } */

/* ensure leaving items are taken out of layout flow so that moving
   animations can be calculated correctly. */
/* .list-leave-active { */
/*     position: absolute; */
/* } */
/* .container { */
/*     height: var(--container-height); */
/*     min-width: 100%; */
/*     padding-left: 1rem; */
/* } */
/**/
/* .style-cont { */
/*     --item-margin: 0.5rem; */
/**/
/*     margin-bottom: var(--item-margin); */
/*     padding-right: 0.5rem; */
/*     scroll-snap-align: start; */
/*     scroll-margin-top: var(--item-margin); */
/**/
/*     cursor: pointer; */
/* } */
/* .style-cont:first-child { */
/*     margin-top: var(--item-margin); */
/* } */
/**/
/* article { */
/*     --article-anim-duration: 0.2s; */
/*     --article-anim-return: 0.3s; */
/*     display: flex; */
/**/
/*     min-height: calc( */
/*         var(--container-height) / var(--videos-in-view) - var(--item-margin) - */
/*             (var(--item-margin) / var(--videos-in-view)) */
/*     ); */
/*     max-height: calc( */
/*         var(--container-height) / var(--videos-in-view) - var(--item-margin) - */
/*             (var(--item-margin) / var(--videos-in-view)) */
/*     ); */
/**/
/*     position: relative; */
/**/
/*     transition: transform var(--article-anim-return); */
/* will-change is used here to "move to the gpu" since this fixes some of the elements snapping oddly in place in firefox (Disable and look at the thumbnails)*/
/*     will-change: transform; */
/*     content-visibility: auto; */
/* } */
/* article:hover { */
/*     transform: translateX(-1rem); */
/*     transition: transform var(--article-anim-duration); */
/* } */
/**/
/* article::after { */
/*     min-width: 120%; */
/*     height: 100%; */
/*     display: block; */
/*     content: ""; */
/*     position: absolute; */
/*     z-index: -1; */
/**/
/*     background-color: #ff0033; */
/**/
/*     transform: translate(110%); */
/*     transition: transform var(--article-anim-return); */
/*     will-change: transform; */
/* } */
/* article:hover::after { */
/*     transform: translate(0%); */
/*     transition: transform var(--article-anim-duration); */
/* } */
/**/
/* .index { */
/*     color: white; */
/*     align-self: center; */
/*     text-align: center; */
/*     width: 4ch; */
/*     margin-right: 0.5rem; */
/*     flex-shrink: 0; */
/* } */
/**/
/* .video-text { */
/*     display: flex; */
/*     flex-direction: column; */
/*     line-height: 1; */
/* } */
/* .title { */
/*     color: white; */
/*     display: -webkit-box; */
/*     -webkit-line-clamp: 4; */
/*     -webkit-box-orient: vertical; */
/*     overflow: hidden; */
/* } */
/* .author { */
/*     display: -webkit-box; */
/*     -webkit-line-clamp: 1; */
/*     -webkit-box-orient: vertical; */
/*     overflow: hidden; */
/**/
/*     margin-top: 0.4rem; */
/* } */

/* Dividing by 7 to spread the first top margin across all images */
/* .thumbnail { */
/*     min-height: calc( */
/*         var(--container-height) / var(--videos-in-view) - var(--item-margin) - */
/*             (var(--item-margin) / var(--videos-in-view)) */
/*     ); */
/*     max-height: calc( */
/*         var(--container-height) / var(--videos-in-view) - var(--item-margin) - */
/*             (var(--item-margin) / var(--videos-in-view)) */
/*     ); */
/*     margin-right: 0.5rem; */
/* } */
</style>
