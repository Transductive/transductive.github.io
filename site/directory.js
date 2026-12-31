const search = document.querySelector("#search");
const filters = document.querySelectorAll("#filters button");
const projects = document.querySelectorAll("#directory li");
let category = "All";

function update() {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let visible = 0;
    for (const project of projects) {
        const text = [project.id, project.dataset.keywords, project.dataset.category,
            project.querySelector(".project").textContent].join(" ").toLowerCase();
        const matches = category === "All" || project.dataset.category === category;
        project.hidden = !matches || !terms.every(term => text.includes(term));
        if (!project.hidden) visible++;
    }
    document.querySelector("#count").textContent = visible;
    document.querySelector("#empty").hidden = visible !== 0;
    for (const filter of filters) {
        filter.setAttribute("aria-pressed", category === filter.textContent);
    }
}

for (const filter of filters) {
    filter.addEventListener("click", () => {
        category = filter.textContent;
        update();
    });
}
document.querySelector("#empty button").addEventListener("click", () => {
    category = "All";
    search.value = "";
    update();
    search.focus();
});
search.addEventListener("input", update);
document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search.focus();
        search.select();
    }
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector("kbd").textContent = "⌘ K";
search.closest(".search").hidden = false;
document.querySelector("#filters").hidden = false;
update();
