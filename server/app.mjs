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

app.use(cors(corsOptions));

const youtube = await Innertube.create({ cache: new UniversalCache(false) });

app.get("/playlist/:id", async (request, response) => {
    let id = request.params.id;
    let playlist = await youtube.getPlaylist(id);

    let items = playlist.items;

    //Checking for first continuation
    let continuation = playlist.has_continuation ? await playlist.getContinuation() : null;
    if (continuation != null) {
        items = items.concat(continuation.items);

        //Checking for subsequent continuations
        while (continuation.has_continuation) {
            continuation = await continuation.getContinuation();
            let contItems = continuation.items;
            items = items.concat(contItems);
        }
    }

    //NOTE - Playlist length may be inconsistent with the actual array of items, as some videos may have been removed by yt or user
    response.json(items);
})

app.get("/playlistinfo/:id", async (request, response) => {
    let id = request.params.id;
    let playlist = await youtube.getPlaylist(id);

    console.log(playlist);

    response.json(playlist.info);
})
