import express from 'express';
import { Innertube, UniversalCache } from 'youtubei.js';
import "express-async-errors";
import cors from "cors";

const app = express();
export { app };

const corsOptions = {
    origin: 'http://localhost:5173', // Allow only this origin
    methods: 'GET,POST',
}

app.use(cors(corsOptions))



const youtube = await Innertube.create({ cache: new UniversalCache(false) });
// let videoInfo = await youtube.getInfo("iVrpFYy-Vq0");
// let videoInfo = await youtube.getBasicInfo("iVrpFYy-Vq0");
// let videoInfo = await youtube.getPlaylist("PLsKRNKqgtnEJ8dCTLquwaEwvv1xyyWmVL");
// let playlist = await youtube.getPlaylist("PLA6Q4fImhYLOyuXXZlF7X1tmb5uUBa5iT");

// let items = playlist.items;
// // let continuation = await playlist.getContinuation();

// // console.log(continuation)
// let continuation = playlist.has_continuation ? await playlist.getContinuation() : null;
// if (continuation != null) {
//     items = items.concat(continuation.items);
// }

// while (continuation.has_continuation) {
//     continuation = await continuation.getContinuation();
//     let contItems = continuation.items;
//     items = items.concat(contItems);
// }

// console.log(items.length);
// console.log("Ready");

// app.get("/playlist", (request, response) => {
//     // console.log(request);
//     console.log(items.length)
//     response.json(items);
//     // response.json(continuation);
// })

app.get("/playlist/:id", async (request, response) => {
    console.time("Playlist")
    let id = request.params.id;
    let playlist = await youtube.getPlaylist(id);

    let items = playlist.items;

    //Checking for first continuation
    let continuation = playlist.has_continuation ? await playlist.getContinuation() : null;
    if (continuation != null) {
        items = items.concat(continuation.items);
    }

    //Checking for subsequent continuations
    while (continuation.has_continuation) {
        continuation = await continuation.getContinuation();
        let contItems = continuation.items;
        items = items.concat(contItems);
    }

    console.log(items.length);

    //NOTE - Playlist length may be inconsistent with the actual array of items, as some videos may have been removed by yt or user
    response.json(items);
    console.timeEnd("Playlist")
})
