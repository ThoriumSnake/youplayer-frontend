import express from "express";
import http from "http";
import { WebSocketServer } from "ws";

import { Innertube, UniversalCache } from "youtubei.js";
import "express-async-errors";
import cors from "cors";

// import { Log } from "youtubei.js";
// Log.setLevel(Log.Level.DEBUG);

const app = express();

var server = http.createServer(app);
const wss = new WebSocketServer({ server });
export { app, server };

import { randomUUID } from "crypto";
let commentClients = new Map();

const corsOptions = {
    origin: "http://localhost:5173", // Allow only this origin
    methods: "GET,POST",
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "50mb" })); // for parsing application/json
app.use(express.urlencoded({ extended: true })); // for parsing application/x-www-form-urlencoded

const youtube = await Innertube.create({ cache: new UniversalCache(false) });

app.get("/video/:id", async (request, response) => {
    let id = request.params.id;
    let video = await youtube.getBasicInfo(id);
    console.log(video);

    response.json(video);
});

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
});

app.get("/playlistinfo/:id", async (request, response) => {
    let id;
    let playlist;
    try {
        id = request.params.id;
        playlist = await youtube.getPlaylist(id);
    } catch (error) {
        console.log(error);
        if (error instanceof InnertubeError) {
            if (error.info.text.text === "The playlist does not exist.") {
                response.status(500).send("The playlist does not exist or is private.");
                throw error;
            }
        }
        throw error;
    }

    let info = playlist.info;
    info.id = id;
    response.json(playlist.info);
});

app.get("/video_comments/:id", async (request, response) => {
    let id = request.params.id;
    let sort_by = request.query.sort;
    let comments = await youtube.getComments(id, sort_by);
    let contents = comments.contents;

    //Checking for first continuation
    let continuation = comments.has_continuation ? await comments.getContinuation() : null;
    if (continuation != null) {
        contents = contents.concat(continuation.contents);

        console.log(continuation.token);
        //Checking for subsequent continuations
        while (continuation.has_continuation) {
            continuation = await continuation.getContinuation();
            contents = contents.concat(continuation.contents);
        }
    }

    comments.contents = contents;
    response.json(comments);
});

//NOTE: This doesn't work at all the way I expected it to lmao
app.get("/comments_next", async (request, response) => {
    let videoId = request.query.video_id;
    let lastCommentId = request.query.comment_id;
    console.log(videoId);
    console.log(lastCommentId);

    let comments = await youtube.getComments(videoId, "TOP_COMMENTS", lastCommentId);
    console.log(comments);
    response.json(comments);
});

wss.on("connection", (ws) => {
    let clientId = randomUUID();
    commentClients.set(clientId, { ws: ws, comments: {} });
    console.log(`Client ${clientId} connected via WebSocket!`);

    ws.on("message", (msg) => {
        let data = JSON.parse(msg);
        console.log(`${clientId} message`);

        if (data.event === "initial_comments") {
            let id = data.videoId;
            let sortBy = data.sortBy;
            youtube.getComments(id, sortBy).then((comments) => {
                let response = {};
                response.event = "initial_comments";
                response.comments = comments;
                response.hasContinuation = comments.has_continuation;
                ws.send(JSON.stringify(response));

                commentClients.set(clientId, { ws: ws, comments: comments });

                console.log(`${clientId} comments`);
            });
        }

        if (data.event === "continuation_comments") {
            let comments = commentClients.get(clientId).comments;

            if (!comments.has_continuation) return;
            comments.getContinuation().then((continuation) => {
                let response = {};
                response.event = "continuation_comments";
                response.comments = continuation;
                response.hasContinuation = continuation.has_continuation;
                ws.send(JSON.stringify(response));

                commentClients.set(clientId, { ws: ws, comments: continuation });

                console.log(`${clientId} continuation`);
            });
        }
    });

    ws.on("close", () => {
        console.log(`Client ${clientId} disconnected`);
        commentClients.delete(clientId);
    });
});
