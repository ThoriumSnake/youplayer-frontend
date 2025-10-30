<script setup>
import { onClickOutside } from "@vueuse/core";
import { useTemplateRef } from "vue";

const props = defineProps({
    height: { type: String, required: true },
    width: { type: String, required: true },
});

let open = defineModel({ type: Boolean, required: true, default: false });
let popup = useTemplateRef("popup");

onClickOutside(popup, () => (open.value = false));
</script>

<template>
    <div ref="popup" v-if="open" class="container">
        <slot></slot>
    </div>
</template>

<style scoped>
.container {
    height: v-bind("props.height");
    width: v-bind("props.width");

    margin-top: 0.7rem;
    /* margin-left: 0.5rem; */
    position: absolute;

    border-radius: 5%;

    background-color: #282828;
}
</style>
