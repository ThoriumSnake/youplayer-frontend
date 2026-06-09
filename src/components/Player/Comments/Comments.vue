<script setup>
//TODO  Get comment replies
//TODO  Auto load continuation on scroll
//TODO  Get likes, profile, etc and style comments

//TODO  Test: E2E test with video item. Check if specific videos all return comments and comments are unique
import { ref, watch } from "vue";

import { currentVideo } from "@/services/playlist";
import {
    updateComments,
    getContinuation,
    comments,
    commentsHeader,
    unavailable,
    canGetContinuation,
} from "@/services/comments";

watch(currentVideo, (newVideo) => {
    console.log(newVideo);
    updateComments(newVideo.id, "TOP_COMMENTS");
});
</script>

<template>
    <ul class="comment-container">
        <h2 v-if="unavailable">Comments for this video are disabled or unavailable.</h2>
        <h2 v-if="commentsHeader.count">{{ commentsHeader.count.text }}</h2>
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
