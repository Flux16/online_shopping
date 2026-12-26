// header.js (ТЗ №9) — общая шапка магазина: название, имя пользователя,
// счётчик единиц корзины и переходы. Значения приходят из актуальных данных.

import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";


export function createHeader(props) {
    let data = props || {};
    let header = document.createElement("header");
    header.className = "topbar";

    let inner = document.createElement("div");
    inner.className = "topbar-inner";

    let logo = document.createElement("button");
    logo.type = "button";
    logo.className = "logo";
    logo.id = "logo-home";
    logo.title = "На главную";

    let mark = document.createElement("span");
    mark.className = "logo-mark";
    mark.textContent = data.logoMark !== undefined ? String(data.logoMark) : "OS";
    logo.appendChild(mark);
    logo.appendChild(document.createTextNode(" "));

    let logoText = document.createElement("span");
    logoText.className = "logo-text";
    logoText.textContent = data.storeName !== undefined ? String(data.storeName) : "Online Shopping";
    logo.appendChild(logoText);

    logo.addEventListener("click", function () {
        if (typeof data.onHome === "function") {
            data.onHome();
        }
    });
    inner.appendChild(logo);

    let tagline = document.createElement("p");
    tagline.className = "topbar-tagline";
    tagline.textContent = data.tagline !== undefined
        ? String(data.tagline)
        : "Frontend v9.0 • Компонентная архитектура";
    inner.appendChild(tagline);

    let actions = document.createElement("div");
    actions.className = "topbar-actions";

    let user = document.createElement("span");
    user.className = "top-user";
    user.id = "top-user";
    user.textContent = data.userName !== undefined ? String(data.userName) : "Гость";
    actions.appendChild(user);

    let cartButton = createButton({
        text: "Корзина",
        variant: "soft",
        className: "topbar-btn",
        id: "top-cart-btn",
        onClick: function () {
            if (typeof data.onCart === "function") {
                data.onCart();
            }
        }
    });
    cartButton.appendChild(document.createTextNode(" "));
    cartButton.appendChild(createStatusBadge({
        id: "top-cart-count",
        className: "badge",
        baseClass: "status-badge",
        tone: "",
        text: data.cartCount === undefined ? "0" : String(data.cartCount)
    }));
    actions.appendChild(cartButton);

    actions.appendChild(createButton({
        text: "Личный кабинет",
        variant: "soft",
        className: "topbar-btn",
        id: "top-account-btn",
        onClick: function () {
            if (typeof data.onAccount === "function") {
                data.onAccount();
            }
        }
    }));

    inner.appendChild(actions);
    header.appendChild(inner);

    let navigation = Array.isArray(data.navigation) ? data.navigation : [];

    for (let i = 0; i < navigation.length; i++) {
        header.appendChild(navigation[i]);
    }

    return header;
}


export function updateHeader(header, state) {
    if (header === null || header === undefined) {
        return;
    }

    let data = state || {};

    if (data.userName !== undefined) {
        let user = header.querySelector("#top-user");

        if (user !== null) {
            user.textContent = String(data.userName);
        }
    }

    if (data.cartCount !== undefined) {
        let count = header.querySelector("#top-cart-count");

        if (count !== null) {
            count.textContent = String(data.cartCount);
        }
    }
}
