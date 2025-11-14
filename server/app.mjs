import { Innertube, UniversalCache } from "youtubei.js";
//NOTE  Need this import for missing playlists, comments, etc errors to work
import { InnertubeError } from "./node_modules/youtubei.js/dist/src/utils/Utils.js";
import "express-async-errors";
import cors from "cors";

import express from "express";
import http from "http";
import { Server as ioServer } from "socket.io";

// import { Log } from "youtubei.js";
// Log.setLevel(Log.Level.DEBUG);

const corsOptions = {
    origin: "http://localhost:5173", // Allow only this origin
    methods: "GET,POST",
};

const app = express();
var server = http.createServer(app);
const io = new ioServer(server, {
    cors: corsOptions,
    connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000,
        skipMiddlewares: true,
    },
});

export { app, server };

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


io.on("connection", async (socket) => {
    //NOTE Do not remove this or the connection state recovery will break. The reason this is necessary is because the server must send at least one event to recover the state. As far as I know the data can be anything
    //https://socket.io/docs/v4/connection-state-recovery (Toward the bottom)
    socket.emit("ping", new Date().toISOString());
    console.log(`Client ${socket.id} connected via WebSocket!`);

    if (socket.recovered) {
        console.log(`Socket ${socket.id} recovered`);
        console.log(socket.data);
    }

    //NOTE  Because of retry ALL emits from the client must be acknowledged by the server
    socket.on("request_comments", async (videoId, sortBy, retry_ack) => {
        try {
            console.log(videoId);
            let comments = await youtube.getComments(videoId, sortBy);
            comments.hasContinuation = comments.has_continuation;
            let responses = await socket.emitWithAck("initial_comments", comments);

            socket.data.comments = comments;
            retry_ack();
        } catch (error) {
            retry_ack();
            console.log(error);
            if (!(error instanceof InnertubeError)) return;
            if (error.message !== "Comments page did not have any content.") return;

            socket.emit("comments_error", { code: 0, name: "NO_CONTENT" });
        }
    });

    socket.on("request_continuation", async (retry_ack) => {
        retry_ack();
        try {
            let comments = socket.data.comments;
            console.log(
                "Previous continuation first comment ID: " +
                    comments.contents[0].comment.comment_id,
            );
            if (!comments)
                socket.emit("comments_error", { code: 1, name: "COMMENTS_OBJECT_FAILURE" });

            if (comments.has_continuation) {
                let continuation = await comments.getContinuation();
                continuation.hasContinuation = continuation.has_continuation;
                let responses = await socket.emitWithAck("continuation_comments", continuation);

                console.log(`Before: ${socket.data.comments.contents[0].comment.comment_id}`);
                socket.data.comments = continuation;
                console.log(`After: ${socket.data.comments.contents[0].comment.comment_id}`);
            } else socket.emit("comments_error", { code: 2, name: "CONTINUATION_FAILURE" });
        } catch (error) {
            console.log(error);
        }
    });

    socket.on("disconnect", (reason) => {
        console.log(`Client ${socket.id} disconnected`);
        console.log(reason);
    });
});

// setInterval(() => {
//     io.emit("ping", new Date().toISOString());
// }, 1000);

// app.get("/video_comments/:id", async (request, response) => {
//     let id = request.params.id;
//     let sort_by = request.query.sort;
//     let comments = await youtube.getComments(id, sort_by);
//     let contents = comments.contents;
//
//     //Checking for first continuation
//     let continuation = comments.has_continuation ? await comments.getContinuation() : null;
//     if (continuation != null) {
//         contents = contents.concat(continuation.contents);
//
//         console.log(continuation.token);
//         //Checking for subsequent continuations
//         while (continuation.has_continuation) {
//             continuation = await continuation.getContinuation();
//             contents = contents.concat(continuation.contents);
//         }
//     }
//
//     comments.contents = contents;
//     response.json(comments);
// });
//
// //NOTE: This doesn't work at all the way I expected it to lmao
// app.get("/comments_next", async (request, response) => {
//     let videoId = request.query.video_id;
//     let lastCommentId = request.query.comment_id;
//     console.log(videoId);
//     console.log(lastCommentId);
//
//     let comments = await youtube.getComments(videoId, "TOP_COMMENTS", lastCommentId);
//     console.log(comments);
//     response.json(comments);
// });

// wss.on("connection", (ws) => {
//     let clientId = randomUUID();
//     commentClients.set(clientId, { ws: ws, comments: {} });
//     console.log(`Client ${clientId} connected via WebSocket!`);
//
//     ws.on("message", (msg) => {
//         let data = JSON.parse(msg);
//         console.log(`${clientId} message`);
//
//         if (data.event === "initial_comments") {
//             let id = data.videoId;
//             let sortBy = data.sortBy;
//             youtube.getComments(id, sortBy).then((comments) => {
//                 let response = {};
//                 response.event = "initial_comments";
//                 response.comments = comments;
//                 response.hasContinuation = comments.has_continuation;
//                 ws.send(JSON.stringify(response));
//
//                 commentClients.set(clientId, { ws: ws, comments: comments });
//
//                 console.log(`${clientId} comments`);
//             });
//         }
//
//         if (data.event === "continuation_comments") {
//             let comments = commentClients.get(clientId).comments;
//
//             if (!comments.has_continuation) return;
//             comments.getContinuation().then((continuation) => {
//                 let response = {};
//                 response.event = "continuation_comments";
//                 response.comments = continuation;
//                 response.hasContinuation = continuation.has_continuation;
//                 ws.send(JSON.stringify(response));
//
//                 commentClients.set(clientId, { ws: ws, comments: continuation });
//
//                 console.log(`${clientId} continuation`);
//             });
//         }
//     });
//
//     ws.on("close", () => {
//         console.log(`Client ${clientId} disconnected`);
//         commentClients.delete(clientId);
//     });
// });
