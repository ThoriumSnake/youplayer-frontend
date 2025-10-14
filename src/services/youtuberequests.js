//TODO - Add private playlist error to the dialog component rather than toast (It also shouldn't even be an error)

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

export async function getPlaylist(id) {
    let request;

    try {
        request = await fetch(`${SERVER_URL}/playlist/${id}`);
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

        let bodyMessage = await request.text();
        if (bodyMessage) throw new Error(bodyMessage);

        throw new Error(
            `Playlist information request returned ${request.status} ${request.statusText}`,
        );
    } catch (error) {
        if (error instanceof TypeError)
            alert(`The server is not on, genius (Or your internet sucks rn): ${error}`);
        else throw error;
    }
}

export async function getVideoComments(id, sort_by) {
    try {
        let request = await fetch(`${SERVER_URL}/video_comments/${id}`);
        if (request.ok) return await request.json();

        let bodyMessage = await request.text();
        if (bodyMessage) throw new Error(bodyMessage);

        throw new Error(
            `Request for comments from ${id} returned ${request.status} ${request.statusText}`,
        );
    } catch (error) {
        if (error instanceof TypeError)
            alert(`The server is not on, genius (Or your internet sucks rn): ${error}`);
        else throw error;
    }
}
