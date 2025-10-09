export function sortList(type, list) {
    return sorters[type](list);
}

let sorters = {
    default: (list) => list,
    random: randomize,
};

function randomize(list) {
    let randomized = list.slice();

    for (let i = randomized.length - 1; i >= 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [randomized[i], randomized[j]] = [randomized[j], randomized[i]];
    }

    return randomized;
}
