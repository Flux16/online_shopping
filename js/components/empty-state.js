// empty-state.js (ТЗ №9) — общий компонент понятного пустого состояния.
// Не создаёт фиктивных карточек, заказов или сумм.


export function createEmptyState(props) {
    let data = props || {};
    let element = document.createElement(data.tag === "div" ? "div" : "p");
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();

    element.className = ["empty-state", className].filter(function (part) {
        return part !== "";
    }).join(" ");

    if (data.id) {
        element.id = String(data.id);
    }

    if (data.role) {
        element.setAttribute("role", String(data.role));
    }

    element.hidden = data.hidden === true;
    element.textContent = data.text === undefined || data.text === null ? "" : String(data.text);
    return element;
}
