<script setup>
import PhShuffleSimpleLight from "~icons/ph/shuffle-simple-light";
import CarbonRepeat from "~icons/carbon/repeat";
import CarbonRepeatOne from "~icons/carbon/repeat-one";
import EpRefresh from "~icons/ep/refresh";
import { ref } from "vue";

const LoopState = Object.freeze({
    NoLoop: 0,
    LoopPLaylist: 1,
    LoopVideo: 2,
});

const emit = defineEmits(["randomizeList"]);

let shuffleOn = defineModel("shuffle-on", { type: Boolean, required: true });
let selectedSort = defineModel("selected-sort", {
    type: String,
    required: true,
    default: "default",
});
let searchText = defineModel("search-text", { type: String, required: true });
let loopState = defineModel("loop-state", { type: Number, required: true });

//TODO Add a shortcut key for search box
</script>

<template>
    <div>
        <div class="controls-cont">
            <input
                v-model="searchText"
                class="video-search"
                name="search"
                placeholder="Search Videos"
            />

            <div class="button-cont">
                <button class="repeat" @click="loopState = (loopState + 1) % 3">
                    <CarbonRepeatOne
                        class="icon button-on"
                        v-if="loopState == LoopState.LoopVideo"
                    ></CarbonRepeatOne>
                    <CarbonRepeat
                        class="icon"
                        v-else
                        :class="{ 'loop-off': loopState == 0, 'button-on': loopState == 1 }"
                    ></CarbonRepeat>
                </button>

                <button @click="shuffleOn = !shuffleOn" class="shuffle">
                    <PhShuffleSimpleLight
                        class="icon"
                        :class="{ 'button-on': shuffleOn, 'shuffle-off': !shuffleOn }"
                    ></PhShuffleSimpleLight>
                </button>
            </div>

            <div class="select-cont">
                <select name="sort" v-model="selectedSort">
                    <option value="default">Default Order</option>
                    <option value="name">Sort by Name</option>
                    <option value="author">Sort by Author</option>
                    <option value="duration">Sort by Duration</option>
                    <option value="reverse">Reverse Playlist</option>
                    <option value="random">Randomize Playlist</option>
                </select>
                <Transition name="random">
                    <button v-if="selectedSort === 'random'" @click="$emit('randomizeList')">
                        <EpRefresh class="icon"></EpRefresh>
                    </button>
                </Transition>
            </div>
        </div>
    </div>
</template>

<style scoped>
.controls-cont {
    height: 100%;
    display: flex;
    flex-wrap: wrap;

    padding: 0.5rem;
    margin-top: 0.5rem;
    justify-content: space-between;
    align-content: space-between;
}

.icon {
    height: 32px;
    width: 32px;
    font-size: 16px;
    color: white;
    transition: color 0.3s;
    /*Doing this to center SVG within button*/
    display: block;
}

button {
    border: none;
    border-radius: 10px;
    background-color: #ffffff00;
    cursor: pointer;
    color: black;
}

.button-cont {
    display: flex;
    align-items: center;
}

.shuffle .icon {
    margin-left: 0.5rem;
}
.button-on {
    color: #dd0033;
}

.video-search {
    text-align: center;
    flex: 0 0 75%;
    height: 2rem;

    border: none;
    border-top: 1px solid white;
    border-bottom: 1px solid white;
    outline: none;
    background-color: #00000000;
    color: white;
    font-size: 16px;

    transition: border-color 0.5s;
}
.video-search:focus {
    border-color: #ff0033;

    transition: border-color 0.25s;
}

.select-cont {
    display: flex;
    flex-direction: row;
    align-items: center;

    margin-bottom: 0.5rem;
}
.select-cont .icon {
    height: 20px;
    width: 20px;
}
.random-enter-active {
    transition: transform 0.25s ease;
}
.random-leave-active {
    transition: transform 0.5s ease;
}

.random-enter-from,
.random-leave-to {
    transform: translateY(40px);
}

select {
    color: black;
    background-color: white;
    height: min-content;
    border: none;

    margin-left: 0.2rem;
    border-bottom: solid black 1px;
    font-size: 14px;
    cursor: pointer;
    transition: border-bottom 0.7s;
}
select:focus {
    border-bottom: solid red 1px;
    transition: border-bottom 0.3s;
}
</style>
