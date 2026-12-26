// admin-product-row.js (ТЗ №9) — строка таблицы товаров админ-панели.
// Передаёт ID товара для редактирования, архивирования, восстановления и удаления.

import { formatPrice } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";


export function createAdminProductRow(props) {
    let data = props || {};
    let productId = data.id !== undefined ? data.id : data.productId;
    let isArchived = data.isArchived === true;
    let stateText = data.stateText !== undefined ? String(data.stateText) : (isArchived ? "В архиве" : "Активен");
    let stateTone = data.stateTone !== undefined ? String(data.stateTone) : (isArchived ? "state-archived" : "state-active");
    let priceText = data.priceText !== undefined ? String(data.priceText) : formatPrice(Number(data.price));

    let row = document.createElement("tr");
    row.setAttribute("data-product-id", String(productId));

    let idCell = document.createElement("td");
    idCell.textContent = String(productId);
    row.appendChild(idCell);

    let nameCell = document.createElement("td");
    nameCell.className = "cell-name";
    nameCell.textContent = data.name === undefined || data.name === null ? "" : String(data.name);
    row.appendChild(nameCell);

    let categoryCell = document.createElement("td");
    categoryCell.textContent = data.category === undefined || data.category === null ? "" : String(data.category);
    row.appendChild(categoryCell);

    let priceCell = document.createElement("td");
    priceCell.className = "cell-price";
    priceCell.textContent = priceText;
    row.appendChild(priceCell);

    let stateCell = document.createElement("td");
    stateCell.appendChild(createStatusBadge({
        text: stateText,
        className: "state-badge",
        baseClass: "status-badge",
        tone: stateTone
    }));
    row.appendChild(stateCell);

    let actionsCell = document.createElement("td");
    let actions = document.createElement("div");
    actions.className = "row-actions";

    actions.appendChild(createButton({
        text: data.editText !== undefined ? data.editText : "Изменить",
        variant: "secondary",
        className: "btn-sm small-btn",
        onClick: function () {
            if (typeof data.onEdit === "function") {
                data.onEdit(productId);
            }
        }
    }));

    actions.appendChild(createButton({
        text: isArchived ? "Восстановить" : "В архив",
        variant: "secondary",
        className: "btn-sm small-btn",
        onClick: function () {
            if (typeof data.onToggleArchive === "function") {
                data.onToggleArchive(productId);
            }
        }
    }));

    actions.appendChild(createButton({
        text: "Удалить",
        variant: "danger",
        className: "btn-sm small-btn",
        onClick: function () {
            if (typeof data.onDelete === "function") {
                data.onDelete(productId);
            }
        }
    }));

    actionsCell.appendChild(actions);
    row.appendChild(actionsCell);
    return row;
}
