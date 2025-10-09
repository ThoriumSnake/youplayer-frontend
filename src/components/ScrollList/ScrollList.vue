<script setup>
import { useTemplateRef, onMounted, watch } from "vue";

let props = defineProps({
    horizontalScrolling: Boolean,
    scrollSpeed: { type: Number, default: 1000 },
});

let scrollToTop = defineModel({ type: Boolean, default: false });
let list = useTemplateRef("list");

//Doing this to enable horizontal scrolling and faster scrolling
function scroll(event) {
    if (event) {
        if (props.horizontalScrolling)
            event.currentTarget.scrollLeft += Math.sign(event.deltaY) * props.scrollSpeed;
        else event.currentTarget.scrollTop += Math.sign(event.deltaY) * props.scrollSpeed;
    }
}

function scrollTo(value) {
    list.value.scrollTo({ top: value, left: 0, behavior: "smooth" });
}

watch(scrollToTop, (value) => {
    if (value) scrollTo(0);
    scrollToTop.value = false;
});

onMounted(() => {
    history.scrollRestoration = "manual";
});
</script>

<template>
    <!-- Preventing default scroll -->
    <ol ref="list" :class="{ horizontal: props.horizontalScrolling }" v-on:wheel.prevent="scroll">
        <slot></slot>
    </ol>
</template>

<style scoped>
ol {
    max-width: fit-content;
    height: 100%;
    display: flex;
    overflow: hidden;
    /* scroll-behavior: smooth; */

    flex-direction: column;
    flex-wrap: nowrap;

    scrollbar-width: thin;
    scrollbar-gutter: stable;

    scroll-snap-type: y mandatory;
}

ol:hover {
    overflow-y: scroll;
}

.horizontal {
    height: auto;
    flex-direction: row;
}

.horizontal:hover {
    overflow-x: scroll;
    overflow-y: hidden;
}
</style>
