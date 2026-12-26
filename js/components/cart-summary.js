// cart-summary.js (ТЗ №9) — сводка корзины: позиции, единицы,
// готовый итог и допустимость оформления. Кнопка передаёт запрос Checkout.

import { formatPrice } from "../format.js";
import { createButton } from "./button.js";


export function createCartSummary(props) {
    let data = props || {};
    let summary = document.createElement("div");
    summary.className = "cart-summary";
    summary.setAttribute("data-checkout-allowed", data.checkoutAllowed === false ? "false" : "true");

    let positions = document.createElement("span");
    positions.appendChild(document.createTextNode("Позиций: "));
    let positionsValue = document.createElement("strong");
    positionsValue.id = "positions-count";
    positionsValue.textContent = data.positionsText !== undefined
        ? String(data.positionsText)
        : String(data.positions === undefined ? 0 : data.positions);
    positions.appendChild(positionsValue);
    summary.appendChild(positions);

    let units = document.createElement("span");
    units.appendChild(document.createTextNode("Единиц: "));
    let unitsValue = document.createElement("strong");
    unitsValue.id = "units-count";
    unitsValue.textContent = data.unitsText !== undefined
        ? String(data.unitsText)
        : String(data.units === undefined ? 0 : data.units);
    units.appendChild(unitsValue);
    summary.appendChild(units);

    let total = document.createElement("span");
    total.className = "cart-total";
    total.appendChild(document.createTextNode("Итого: "));
    let totalValue = document.createElement("strong");
    totalValue.id = "cart-total";
    totalValue.textContent = data.totalText !== undefined
        ? String(data.totalText)
        : formatPrice(Number(data.total) || 0);
    total.appendChild(totalValue);
    summary.appendChild(total);

    summary.appendChild(createButton({
        text: data.checkoutText !== undefined ? data.checkoutText : "Оформить заказ",
        variant: "primary",
        id: "checkout-start",
        onClick: function () {
            if (typeof data.onCheckout === "function") {
                data.onCheckout();
            }
        }
    }));

    return summary;
}


export function updateCartSummary(summary, props) {
    let data = props || {};
    let positions = summary.querySelector("#positions-count");
    let units = summary.querySelector("#units-count");
    let total = summary.querySelector("#cart-total");

    if (positions !== null) {
        positions.textContent = data.positionsText !== undefined
            ? String(data.positionsText)
            : String(data.positions === undefined ? 0 : data.positions);
    }

    if (units !== null) {
        units.textContent = data.unitsText !== undefined
            ? String(data.unitsText)
            : String(data.units === undefined ? 0 : data.units);
    }

    if (total !== null) {
        total.textContent = data.totalText !== undefined
            ? String(data.totalText)
            : formatPrice(Number(data.total) || 0);
    }

    summary.setAttribute("data-checkout-allowed", data.checkoutAllowed === false ? "false" : "true");
}
