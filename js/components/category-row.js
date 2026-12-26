// category-row.js (ТЗ №9) — строка категории в админ-панели.
// Передаёт прежнее имя и введённое значение для переименования либо имя для удаления.

import { createButton } from "./button.js";


let categoryRowSequence = 0;


export function createCategoryRow(props) {
    let data = props || {};
    let oldName = data.name === undefined || data.name === null ? "" : String(data.name);

    let row = document.createElement("div");
    row.className = "category-row card";

    let input = document.createElement("input");
    input.type = "text";
    input.className = "input category-name-input";
    categoryRowSequence++;
    input.id = "category-name-" + categoryRowSequence;
    input.value = oldName;
    input.setAttribute("aria-label", "Название категории " + oldName);
    row.appendChild(input);

    let count = document.createElement("span");
    count.className = "category-count";
    count.textContent = "Товаров: " + data.count;
    row.appendChild(count);

    row.appendChild(createButton({
        text: "Переименовать",
        variant: "secondary",
        className: "btn-sm small-btn",
        onClick: function () {
            if (typeof data.onRename === "function") {
                data.onRename(oldName, input.value);
            }
        }
    }));

    row.appendChild(createButton({
        text: "Удалить",
        variant: "danger",
        className: "btn-sm small-btn",
        onClick: function () {
            if (typeof data.onDelete === "function") {
                data.onDelete(oldName);
            }
        }
    }));

    return row;
}
