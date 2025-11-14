<script setup>
import { ref, watch } from "vue";

import { currentVideo } from "../Playlist/playlist";
import {
    updateComments,
    getContinuation,
    comments,
    unavailable,
    canGetContinuation,
    commentsEmpty,
} from "@/services/comments";

watch(currentVideo, (newVideo) => {
    updateComments(newVideo.id, "TOP_COMMENTS");
    console.log(comments);
});
</script>

<template>
    <ul class="comment-container">
        <h2 v-if="unavailable">Comments for this video are disabled or unavailable.</h2>
        <h2 v-if="commentsEmpty">No comments</h2>
        <h2 v-if="comments.length > 0">{{ comments.length }} Comments</h2>
        <li
            class="comment-cont"
            v-for="comment_holder in comments"
            :key="comment_holder.comment.comment_id"
        >
            <article>
                <div class="comment-text">
                    <p class="author">{{ comment_holder.comment.author.name }}</p>
                    <p class="text">{{ comment_holder.comment.content.text }}</p>
                </div>
            </article>
        </li>

        <button @click="getContinuation" :disabled="!canGetContinuation">Load more comments</button>
    </ul>
</template>

<style scoped>
.comment-container {
    list-style: none;
}

.comment-cont {
    margin-bottom: 1rem;
}
</style>
