//TODO - Add private playlist error to the dialog component rather than toast (It also shouldn't even be an error)

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

export async function getPlaylist(id, abortSignal) {
    let request;

    try {
        request = await fetch(`${SERVER_URL}/playlist/${id}`, { signal: abortSignal });
        if (request.ok) return await request.json();
        throw new Error(`Playlist items request returned ${request.status} ${request.statusText}`);
    } catch (error) {
        if (error instanceof TypeError)
            alert(`The server is not on, genius (Or your internet sucks rn): ${error}`);
        else throw error;
    }
}

export async function getPlaylistInfo(id) {
    try {
        let request = await fetch(`${SERVER_URL}/playlistinfo/${id}`);
        if (request.ok) return await request.json();

        throw new Error(
            `Playlist information request returned ${request.status} ${request.statusText}`,
        );
    } catch (error) {
        if (error instanceof TypeError)
            alert(`The server is not on, genius (Or your internet sucks rn): ${error}`);
        else throw error;
    }
}

export async function getVideoComments(videoId, sort_by) {
    try {
        let request = await fetch(
            `${SERVER_URL}/video_comments/${videoId}?` +
                new URLSearchParams({
                    sort: sort_by,
                }).toString(),
        );
        if (request.ok) return await request.json();

        throw new Error(
            `Request for comments from ${videoId} returned ${request.status} ${request.statusText}`,
        );
    } catch (error) {
        if (error instanceof TypeError)
            alert(`The server is not on, genius (Or your internet sucks rn): ${error}`);
        else throw error;
    }
}

export async function getCommentsContinuation(videoId, lastCommentId) {
    try {
        let request = await fetch(
            `${SERVER_URL}/comments_next?` +
                new URLSearchParams({
                    video_id: videoId,
                    comment_id: lastCommentId,
                }).toString(),
        );
        if (request.ok) return await request.json();

        throw new Error(
            `Request for comments from ${videoId} returned ${request.status} ${request.statusText}`,
        );
    } catch (error) {
        if (error instanceof TypeError)
            alert(`The server is not on, genius (Or your internet sucks rn): ${error}`);
        else throw error;
    }
}
