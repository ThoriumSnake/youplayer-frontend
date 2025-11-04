//TODO - Add private playlist error to the dialog component rather than toast (It also shouldn't even be an error)

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

export async function getPlaylist(id, abortSignal) {
    let request;

    try {
        if (abortSignal)
            request = await fetch(`${SERVER_URL}/playlist/${id}`, { signal: abortSignal });
        else request = await fetch(`${SERVER_URL}/playlist/${id}`);

        if (request.ok) return await request.json();

        throw new Error(`Playlist items request returned ${request.status} ${request.statusText}`);
    } catch (error) {
        throw error;
    }
}

export async function getPlaylistInfo(id, abortSignal) {
    try {
        let request;
        if (abortSignal)
            request = await fetch(`${SERVER_URL}/playlistinfo/${id}`, { signal: abortSignal });
        else request = await fetch(`${SERVER_URL}/playlistinfo/${id}`);

        if (request.ok) return await request.json();

        throw new Error(
            `Playlist information request returned ${request.status} ${request.statusText}`,
        );
    } catch (error) {
        throw error;
    }
}
