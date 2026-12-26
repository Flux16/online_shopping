// top-product-row.js (ТЗ №9) — строка рейтинга популярных товаров.
// Получает готовые место, название, ID и количество проданных единиц.

import { createStatusBadge } from "./status-badge.js";


export function createTopProductRow(props) {
    let data = props || {};
    let row = document.createElement("div");
    row.className = "top-row card";

    let rank = createStatusBadge({
        text: "№" + data.rank,
        className: "top-rank",
        baseClass: "",
        tone: ""
    });
    row.appendChild(rank);

    let name = document.createElement("span");
    name.className = "top-name";
    name.appendChild(document.createTextNode(String(data.name === undefined ? "" : data.name) + " "));

    let idText = document.createElement("small");
    idText.textContent = "ID " + data.productId;
    name.appendChild(idText);
    row.appendChild(name);

    let qty = document.createElement("strong");
    qty.className = "top-qty";
    qty.textContent = Number(data.quantity) + " шт.";
    row.appendChild(qty);

    return row;
}
