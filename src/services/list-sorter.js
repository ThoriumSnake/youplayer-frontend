export function sortList(type, list) {
    return sorters[type](list);
}

let sorters = {
    default: (list) => list,
    name: sort_names,
    author: sort_authors,
    duration: sort_duration,
    reverse: reverse,
    random: randomize,
};

function sort_names(list) {
    let sorted = list.slice();

    sorted.sort((a, b) => {
        const nameA = a.title.text.toUpperCase(); // ignore upper and lowercase
        const nameB = b.title.text.toUpperCase(); // ignore upper and lowercase

        return nameA.localeCompare(nameB, "en", { sensitivity: "base" });
    });

    return sorted;
}

function sort_authors(list) {
    let sorted = list.slice();

    sorted.sort((a, b) => {
        const nameA = a.author.name.toUpperCase(); // ignore upper and lowercase
        const nameB = b.author.name.toUpperCase(); // ignore upper and lowercase

        return nameA.localeCompare(nameB, "en", { sensitivity: "base" });
    });

    return sorted;
}

function sort_duration(list) {
    let sorted = list.slice();

    sorted.sort((a, b) => a.duration.seconds - b.duration.seconds);

    return sorted;
}

function reverse(list) {
    let reversed = list.slice();

    reversed.reverse();

    return reversed;
}

function randomize(list) {
    let randomized = list.slice();

    for (let i = randomized.length - 1; i >= 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [randomized[i], randomized[j]] = [randomized[j], randomized[i]];
    }

    return randomized;
}
