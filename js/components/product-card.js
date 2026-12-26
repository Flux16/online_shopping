// product-card.js (ТЗ №9) — карточка товара каталога.
// Получает данные для показа и передаёт productId в callback действия.

import { formatPrice } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";


export function createProductCard(props) {
    let data = props || {};
    let product = data.product !== null && typeof data.product === "object" ? data.product : data;
    let productId = data.productId !== undefined ? data.productId : product.id;
    let name = data.name !== undefined ? data.name : product.name;
    let category = data.category !== undefined ? data.category : product.category;
    let price = data.price !== undefined ? data.price : product.price;
    let available = data.available !== undefined
        ? data.available === true
        : product.isArchived !== true;
    let emoji = data.emoji !== undefined && data.emoji !== null
        ? String(data.emoji)
        : "📦";
    let soldUnits = data.soldUnits;

    let card = document.createElement("article");
    card.className = "product-card card" + (available ? "" : " product-unavailable");
    card.setAttribute("data-id", String(productId));

    let thumb = document.createElement("div");
    thumb.className = "product-thumb";
    thumb.textContent = emoji;

    let badge = document.createElement("span");
    badge.className = "thumb-badge";
    badge.textContent = "ID " + productId;
    thumb.appendChild(badge);
    card.appendChild(thumb);

    let body = document.createElement("div");
    body.className = "product-body";

    let title = document.createElement("h3");
    title.className = "product-name";
    title.textContent = String(name === undefined || name === null ? "" : name);
    body.appendChild(title);

    let categoryNode = document.createElement("span");
    categoryNode.className = "product-category";
    categoryNode.textContent = String(category === undefined || category === null ? "" : category);
    body.appendChild(categoryNode);

    let priceRow = document.createElement("div");
    priceRow.className = "product-price";
    let current = document.createElement("strong");
    current.textContent = data.priceText !== undefined
        ? String(data.priceText)
        : formatPrice(Number(price));
    priceRow.appendChild(current);

    if (!available) {
        priceRow.appendChild(createStatusBadge({
            className: "product-availability",
            baseClass: "status-badge",
            tone: "state-archived",
            text: "Нет в продаже"
        }));
    }

    body.appendChild(priceRow);

    let meta = document.createElement("div");
    meta.className = "product-meta";

    if (data.soldText !== undefined && data.soldText !== null) {
        meta.textContent = String(data.soldText);
    } else if (soldUnits === undefined || soldUnits === null || Number(soldUnits) < 0) {
        meta.textContent = "Продажи: нет данных";
    } else {
        meta.textContent = "Продано: " + Number(soldUnits) + " шт.";
    }

    body.appendChild(meta);

    let addButton = createButton({
        text: data.addText !== undefined ? data.addText : "В корзину",
        variant: "primary",
        className: "product-add",
        disabled: !available,
        onClick: function () {
            if (typeof data.onAddToCart === "function") {
                data.onAddToCart(productId);
            }
        }
    });
    body.appendChild(addButton);

    card.appendChild(body);

    if (typeof data.onOpenDetails === "function") {
        card.addEventListener("click", function (event) {
            if (event.target !== null && event.target.closest("button") !== null) {
                return;
            }

            data.onOpenDetails(productId);
        });
    }

    return card;
}
