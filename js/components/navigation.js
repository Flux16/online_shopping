// navigation.js (ТЗ №9) — общий компонент навигации по разделам.
// Создаёт кнопки переходов, обновляет активный раздел, доступность и видимость.

import { createButton } from "./button.js";


export function createNavigation(props) {
    let data = props || {};
    let nav = document.createElement("nav");
    let className = data.className === undefined || data.className === null ? "nav" : String(data.className);
    nav.className = className;

    if (data.id) {
        nav.id = String(data.id);
    }

    nav.setAttribute("aria-label", data.ariaLabel || "Разделы сайта");
    nav.hidden = data.hidden === true;

    if (data.label) {
        let label = document.createElement("span");
        label.className = "admin-nav-label";
        label.textContent = String(data.label);
        nav.appendChild(label);
    }

    let items = Array.isArray(data.items) ? data.items : [];

    for (let i = 0; i < items.length; i++) {
        let item = items[i];
        let view = String(item.view);
        let variant = item.variant === undefined ? "ghost" : item.variant;
        let itemClass = item.className === undefined ? "nav-btn" : String(item.className);
        itemClass += item.active === true ? " active" : "";

        nav.appendChild(createButton({
            text: item.text,
            variant: variant,
            className: itemClass,
            id: item.id,
            title: item.title,
            ariaLabel: item.ariaLabel,
            disabled: item.disabled === true,
            hidden: item.hidden === true,
            data: { view: view },
            onClick: function () {
                if (typeof data.onNavigate === "function") {
                    data.onNavigate(view);
                }
            }
        }));
    }

    let extra = Array.isArray(data.extra) ? data.extra : [];

    for (let i = 0; i < extra.length; i++) {
        nav.appendChild(extra[i]);
    }

    return nav;
}


export function updateNavigation(nav, state) {
    if (nav === null || nav === undefined) {
        return;
    }

    let data = state || {};

    if (data.hidden !== undefined) {
        nav.hidden = data.hidden === true;
    }

    let buttons = nav.querySelectorAll(".nav-btn");

    for (let i = 0; i < buttons.length; i++) {
        let button = buttons[i];
        let view = button.getAttribute("data-view");

        if (data.activeView !== undefined) {
            button.classList.toggle("active", view === data.activeView);
        }

        if (data.disabled !== null && typeof data.disabled === "object" &&
            Object.prototype.hasOwnProperty.call(data.disabled, view)) {
            button.disabled = data.disabled[view] === true;
        }
    }
}
