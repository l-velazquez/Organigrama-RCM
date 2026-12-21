"use strict";

const $ = selector => document.querySelector(selector);
const query = $("#query");
const popup = $(".popup");
const matches = $("#matches");
const messages = {
    es: {
        campus: "Recinto de Ciencias Médicas", university: "Universidad de Puerto Rico",
        title: "Organigrama institucional", updated: "Actualizado el", units: "unidades",
        search: "Buscar por nombre o sigla", hint: "Nombre o sigla", clear: "Borrar búsqueda",
        expand: "Expandir todo", collapse: "Contraer todo", light: "Usar modo claro", dark: "Usar modo oscuro",
        results: "Resultados", empty: "Sin resultados. Pruebe otro nombre o sigla.",
        direct: "Unidades directas", path: "Ruta", loading: "Cargando…",
        groups: {deans: "Decanatos", schools: "Escuelas y facultades", central: "Rectoría y cuerpos de gobierno"},
        error: "No se pudo cargar el organigrama. Vuelva a cargar la página.",
        types: {
            executive_leadership: "Dirección", governing_body: "Órgano de gobierno",
            school_faculty: "Escuela / Facultad", deanship: "Decanato", department: "Departamento",
            division: "División / Sección", associate_deanship: "Decanato asociado o auxiliar",
            office: "Oficina", center: "Centro / Instituto", program: "Programa académico",
            project: "Proyecto / Servicio", clinic: "Clínica", laboratory: "Laboratorio", unit: "Unidad"
        }
    },
    en: {
        campus: "Medical Sciences Campus", university: "University of Puerto Rico",
        title: "Organizational chart", updated: "Updated", units: "units",
        search: "Search by name or acronym", hint: "Name or acronym", clear: "Clear search",
        expand: "Expand all", collapse: "Collapse all", light: "Use light mode", dark: "Use dark mode",
        results: "Results", empty: "No results. Try another name or acronym.",
        direct: "Direct subunits", path: "Path", loading: "Loading…",
        groups: {deans: "Deanships", schools: "Schools and faculties", central: "Chancellor's office and governing bodies"},
        error: "Could not load the chart. Reload the page to try again.",
        types: {
            executive_leadership: "Leadership", governing_body: "Governing body",
            school_faculty: "School / Faculty", deanship: "Deanship", department: "Department",
            division: "Division / Section", associate_deanship: "Associate or assistant deanship",
            office: "Office", center: "Center / Institute", program: "Academic program",
            project: "Project / Service", clinic: "Clinic", laboratory: "Laboratory", unit: "Unit"
        }
    }
};

const paths = {
    moon: "M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z",
    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5",
    clear: "M6 6l12 12M18 6 6 18",
    expand: "M7 8l5-5 5 5M7 16l5 5 5-5",
    collapse: "M7 3l5 5 5-5M7 21l5-5 5 5",
    arrow: "M9 5l7 7-7 7",
    chancellor: "M2 9l10-6 10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20",
    "academic-affairs": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    research: "M9 3h6m-5 0v7l-7 10q-.5 1 1 1h16q1.5 0 1-1l-7-10V3M7 15q3-2 6 0t5 0",
    students: "M2 9l10-5 10 5-10 5L2 9Zm4 3v5q6 5 12 0v-5m4-3v7",
    administration: "M4 7h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Zm4 0V4h8v3M2 12q10 4 20 0m-10 1v3",
    "school-medicine": "M5 3H3v6a5 5 0 0 0 10 0V3h-2M8 14v2a5.5 5.5 0 0 0 11 0v-2m2.5-2.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
    "school-dental": "M12 5C5 0 1 6 5 14c2 10 4 9 5 3q2-6 4 0c1 6 3 7 5-3 4-8 0-14-7-9Z",
    "school-nursing": "M12 21 3 12C-2 4 7 0 12 7c5-7 14-3 9 5Zm-3-9h6m-3-3v6",
    "school-pharmacy": "M4 12 12 4a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8Zm4-4 8 8",
    "school-health": "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z",
    "biosocial-sciences": "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2Q3 12 12 22q9-10 0-20",
    units: "M9 3h6v5H9Zm3 5v4m-7 4v-4h14v4M2 16h6v5H2Zm14 0h6v5h-6Z"
};

function icon(key) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[key] || paths.units);
    svg.append(path);
    return svg;
}

function el(tag, style, text = "") {
    const item = document.createElement(tag);
    item.className = style;
    item.textContent = text;
    return item;
}

function preference(key, value) {
    try {
        if (value === undefined) return localStorage.getItem(key);
        localStorage.setItem(key, value);
    } catch { /* Storage may be disabled. */ }
}

let lang = preference("orgchart-lang") === "en" ? "en" : "es";
let dark = preference("orgchart-theme") ? preference("orgchart-theme") === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
let t, data, selected;
const expanded = new Set(["chancellor"]);
const units = new Map();
const names = new Map();

function indexNames(node) {
    const labels = names.get(node.id) || [];
    labels.push(normalize(node.name));
    names.set(node.id, labels);
    node.sub_elements?.forEach(indexNames);
}

const narrow = matchMedia("(max-width: 760px)");
function placeholder() {
    query.placeholder = narrow.matches ? t.hint : t.search;
}
narrow.addEventListener("change", placeholder);

function theme() {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $("#theme").replaceChildren(icon(dark ? "sun" : "moon"));
    $("#theme").ariaLabel = $("#theme").title = dark ? t.light : t.dark;
}

function translate() {
    t = messages[lang];
    document.documentElement.lang = lang;
    document.title = t.title + " · " + t.campus;
    for (const label of ["campus", "university", "updated"]) $("#" + label).textContent = t[label];
    $("h1").textContent = t.title;
    query.ariaLabel = t.search;
    placeholder();
    matches.ariaLabel = t.results;
    $("#clear").ariaLabel = t.clear;
    for (const key of ["expand", "collapse"]) {
        $("#" + key).replaceChildren(icon(key), el("span", "label", t[key]));
        $("#" + key).title = t[key];
    }
    for (const button of document.querySelectorAll("[data-lang]")) {
        button.setAttribute("aria-pressed", button.dataset.lang === lang);
    }
    theme();
    closeResults();
    if (!data) {
        $("#chart").textContent = data === null ? t.error : t.loading;
        return;
    }
    const date = data[lang].updated;
    $("time").dateTime = date;
    $("time").textContent = new Intl.DateTimeFormat(lang === "es" ? "es-PR" : "en-US",
        {dateStyle: "long", timeZone: "UTC"}).format(new Date(date));
    units.clear();
    $("#chart").replaceChildren(...renderRoot(data[lang].structure.rectoria));
    $("#total").textContent = units.size + " " + t.units;
}

function setOpen(unit, open) {
    unit.row.setAttribute("aria-expanded", open);
    unit.list.hidden = !open;
    if (open) expanded.add(unit.id);
    else expanded.delete(unit.id);
}

// A badge that only repeats the first word of the name ("Oficina" on "Oficina de…") adds noise.
function redundant(name, type) {
    return normalize(name).startsWith(normalize(t.types[type] || "").split(" ")[0] + " ");
}

function label(row, unit, type) {
    const {name, acronym, id} = unit;
    if (unit.parents.length < 2) {
        const symbol = el("span", "symbol");
        symbol.append(icon(id));
        row.append(symbol);
    }
    const text = el("span", "text");
    const title = el("span", "name", name);
    if (acronym && !name.includes("(" + acronym + ")")) title.append(el("span", "acronym", acronym));
    text.append(title);
    if (!redundant(name, type)) text.append(el("span", "badge", t.types[type]));
    row.append(text);
}

function counter(total) {
    const count = el("span", "count", total);
    count.prepend(el("span", "sr", t.direct + " "));
    const word = el("span", "word", " " + t.units);
    word.ariaHidden = "true";
    count.append(word);
    return count;
}

function renderRoot(node) {
    const {name, id, type, acronym, sub_elements: children = []} = node;
    const row = el("div", "row root " + type);
    const unit = {name, id, row, parents: [], acronym, type};
    units.set(id, unit);
    row.tabIndex = -1;
    label(row, unit, type);
    row.append(counter(children.length));
    if (selected === id) highlight(unit);
    const kinds = {deans: ["deanship"], schools: ["school_faculty"]};
    const sections = [];
    for (const key of ["deans", "schools", "central"]) {
        const members = children.filter(child => kinds[key]
            ? kinds[key].includes(child.type)
            : !Object.values(kinds).flat().includes(child.type));
        if (!members.length) continue;
        const section = el("section", "group");
        const heading = el("h2", "", t.groups[key]);
        heading.id = "group-" + key;
        heading.append(el("span", "tally", members.length));
        const list = el("ul", "tree");
        list.setAttribute("aria-labelledby", heading.id);
        for (const child of members) list.append(render(child, [unit]));
        section.append(heading, list);
        sections.push(section);
    }
    return [row, ...sections];
}

function render(node, parents) {
    const {name, id, type, acronym, sub_elements: children} = node;
    const item = el("li", type + " level-" + Math.min(parents.length, 3));
    const row = el(children ? "button" : "div", "row");
    const unit = {name, id, row, parents, acronym, type};
    units.set(id, unit);
    item.append(row);
    label(row, unit, type);
    if (children) {
        row.append(counter(children.length), icon("arrow"));
        unit.list = el("ul", "branches");
        for (const child of children) unit.list.append(render(child, [...parents, unit]));
        item.append(unit.list);
        setOpen(unit, expanded.has(id));
        row.onclick = () => setOpen(unit, unit.list.hidden);
    } else {
        row.tabIndex = -1;
    }
    if (selected === id) highlight(unit);
    return item;
}

// Every unit sits under Rectoría, so the root is left out of the visible path.
function trail(unit) {
    return unit.parents.slice(1).map(parent => parent.name).join(" › ");
}

function highlight(unit) {
    unit.row.setAttribute("aria-current", "true");
    if (unit.parents.length > 1) {
        const path = el("span", "path", trail(unit));
        path.prepend(el("span", "sr", t.path + " "));
        unit.row.querySelector(".name").prepend(path);
    }
}

function deselect() {
    const row = units.get(selected)?.row;
    row?.removeAttribute("aria-current");
    row?.querySelector(".path")?.remove();
    selected = undefined;
}

function jump(unit) {
    closeResults();
    deselect();
    for (const parent of unit.parents) if (parent.list) setOpen(parent, true);
    selected = unit.id;
    highlight(unit);
    unit.row.focus({preventScroll: true});
    unit.row.scrollIntoView({block: "center"});
    $("#status").textContent = [...unit.parents, unit].map(u => u.name).join(" › ");
}

const normalize = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();
let found = [];
let active = -1;

function closeResults() {
    popup.hidden = true;
    query.setAttribute("aria-expanded", "false");
    query.removeAttribute("aria-activedescendant");
    active = -1;
    $("#status").textContent = "";
}

function search() {
    closeResults();
    $("#clear").hidden = !query.value;
    $("kbd").hidden = !!query.value;
    const term = normalize(query.value);
    if (!term) return;
    const compact = term.replaceAll(" ", "");
    const words = term.split(" ");
    found = [];
    for (const unit of units.values()) {
        const name = normalize(unit.name);
        const code = normalize(unit.acronym || "");
        const text = [...names.get(unit.id), code].join(" ");
        if (words.every(word => text.includes(word)) || text.replaceAll(" ", "").includes(compact)) {
            const rank = name === term || code === term ? 0 : name.startsWith(term) ? 1 : 2;
            found.push({unit, rank});
        }
    }
    found.sort((a, b) => a.rank - b.rank);
    matches.replaceChildren();
    for (const {unit} of found) {
        const option = el("li", "option", unit.name);
        option.id = "result-" + unit.id;
        option.setAttribute("role", "option");
        if (unit.acronym && !unit.name.includes("(" + unit.acronym + ")")) option.append(" · " + unit.acronym);
        option.append(el("span", "path", trail(unit) || t.types[unit.type]));
        option.onclick = () => jump(unit);
        matches.append(option);
    }
    $("#summary").textContent = $("#status").textContent = found.length ? t.results + " · " + found.length : t.empty;
    popup.hidden = false;
    query.setAttribute("aria-expanded", "true");
    matches.scrollTop = 0;
    if (found.length) selectOption(0);
}

function selectOption(index) {
    matches.children[active]?.setAttribute("aria-selected", "false");
    active = (index + found.length) % found.length;
    const option = matches.children[active];
    option.setAttribute("aria-selected", "true");
    query.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({block: "nearest"});
}

query.oninput = search;
query.onclick = search;
query.onkeydown = event => {
    if (event.key === "Escape" && !popup.hidden) {
        event.preventDefault();
        closeResults();
    } else if (event.key === "Enter" && active >= 0) {
        jump(found[active].unit);
    } else if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        if (popup.hidden) search();
        else if (found.length) selectOption(active + (event.key === "ArrowDown" ? 1 : -1));
    }
};
document.addEventListener("keydown", event => {
    if (event.key === "/" && event.target !== query && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        query.focus();
        query.select();
        search();
    }
});
for (const event of ["pointerdown", "focusin"]) {
    document.addEventListener(event, e => {
        if (!popup.hidden && e.target !== query && !popup.contains(e.target)) closeResults();
    });
}
$("#clear").onclick = () => {
    query.value = "";
    deselect();
    search();
    query.focus();
};
$("#lens").append(icon("search"));
$("#clear").append(icon("clear"));
$("#theme").onclick = () => {
    dark = !dark;
    preference("orgchart-theme", dark ? "dark" : "light");
    theme();
};
for (const button of document.querySelectorAll("[data-lang]")) {
    button.onclick = () => {
        lang = button.dataset.lang;
        preference("orgchart-lang", lang);
        translate();
    };
}
for (const action of ["expand", "collapse"]) {
    $("#" + action).onclick = () => {
        for (const unit of units.values()) {
            if (unit.list) setOpen(unit, action === "expand");
        }
    };
}

async function load() {
    translate();
    try {
        const [es, en] = await Promise.all(["organigrama.json", "organizational-diagram.json"].map(async file => {
            const response = await fetch(file);
            if (!response.ok) throw new Error(file);
            return (await response.json()).organization;
        }));
        indexNames(es.structure.rectoria);
        indexNames(en.structure.rectoria);
        data = {es, en};
        translate();
        for (const control of document.querySelectorAll(".toolbar [disabled]")) control.disabled = false;
    } catch (error) {
        console.error(error);
        data = null;
        translate();
    }
}
load();
