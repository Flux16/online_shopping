// cart-item.js (ТЗ №9) — строка позиции корзины.
// Показывает актуальную цену, количество, архивность и готовую сумму позиции;
// передаёт productId для изменения количества или удаления.

import { formatPrice } from "../format.js";
import { createButton } from "./button.js";


export function createCartItem(props) {
    let data = props || {};
    let productId = data.productId !== undefined ? data.productId : data.id;
    let quantity = Number(data.quantity);
    let unavailable = data.unavailable === true || data.isArchived === true;
    let missing = data.missing === true || data.name === undefined || data.name === null || data.name === "";
    let name = missing
        ? "Товар не найден (ID " + productId + ")"
        : String(data.name);
    let category = data.category === undefined || data.category === null ? "" : String(data.category);
    let price = Number(data.price);
    let lineTotal = data.lineTotal === undefined ? price * quantity : Number(data.lineTotal);

    let row = document.createElement("div");
    row.className = "cart-item card" + (unavailable ? " cart-unavailable" : "");
    row.setAttribute("data-product-id", String(productId));

    let thumb = document.createElement("div");
    thumb.className = "item-thumb";
    thumb.textContent = missing
        ? "❔"
        : (data.emoji !== undefined && data.emoji !== null ? String(data.emoji) : "📦");
    row.appendChild(thumb);

    let info = document.createElement("div");
    info.className = "item-info";

    let title = document.createElement("strong");
    title.className = "item-name";
    title.textContent = name;
    info.appendChild(title);

    let meta = document.createElement("span");
    meta.className = "item-meta";

    if (data.metaText !== undefined && data.metaText !== null) {
        meta.textContent = String(data.metaText);
    } else if (missing) {
        meta.textContent = "ID " + productId + " • позиция недоступна";
    } else if (data.isArchived === true) {
        meta.textContent = "ID " + productId + " • " + category + " • снят с продажи";
    } else {
        meta.textContent = "ID " + productId + " • " + category + " • " + formatPrice(price) + " за шт.";
    }

    info.appendChild(meta);
    row.appendChild(info);

    if (typeof data.onDecreaseQuantity === "function") {
        row.appendChild(createButton({
            text: "−",
            variant: "secondary",
            className: "btn-sm btn-icon item-qty-btn",
            title: "Уменьшить количество",
            ariaLabel: "Уменьшить количество товара ID " + productId,
            onClick: function () {
                data.onDecreaseQuantity(productId);
            }
        }));
    }

    let qty = document.createElement("span");
    qty.className = "item-qty";
    qty.textContent = "× " + quantity;
    row.appendChild(qty);

    if (typeof data.onIncreaseQuantity === "function") {
        row.appendChild(createButton({
            text: "+",
            variant: "secondary",
            className: "btn-sm btn-icon item-qty-btn",
            title: "Увеличить количество",
            ariaLabel: "Увеличить количество товара ID " + productId,
            onClick: function () {
                data.onIncreaseQuantity(productId);
            }
        }));
    }

    let total = document.createElement("span");
    total.className = "item-total";
    total.textContent = data.lineTotalText !== undefined
        ? String(data.lineTotalText)
        : (unavailable ? "недоступно" : formatPrice(lineTotal));
    row.appendChild(total);

    row.appendChild(createButton({
        text: data.removeText !== undefined ? data.removeText : "Удалить",
        variant: "danger-soft",
        className: "btn-sm item-remove",
        onClick: function () {
            if (typeof data.onRemove === "function") {
                data.onRemove(productId);
            }
        }
    }));

    return row;
}
