// button.js (ТЗ №9) — общий компонент кнопки: текст, вариант,
// доступность и действие через callback.


export function createButton(props) {
    let data = props || {};
    let button = document.createElement("button");
    let variant = data.variant === undefined || data.variant === null ? "" : String(data.variant).trim();
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();

    button.type = data.type === "submit" ? "submit" : "button";
    button.className = ["btn", variant === "" ? "" : "btn-" + variant, className]
        .filter(function (part) {
            return part !== "";
        })
        .join(" ");

    if (data.id) {
        button.id = String(data.id);
    }

    if (data.title) {
        button.title = String(data.title);
    }

    if (data.ariaLabel) {
        button.setAttribute("aria-label", String(data.ariaLabel));
    }

    if (data.name) {
        button.name = String(data.name);
    }

    if (data.data !== null && typeof data.data === "object") {
        let keys = Object.keys(data.data);

        for (let i = 0; i < keys.length; i++) {
            button.setAttribute("data-" + keys[i], String(data.data[keys[i]]));
        }
    }

    button.disabled = data.disabled === true;
    button.hidden = data.hidden === true;
    button.textContent = data.text === undefined || data.text === null ? "" : String(data.text);

    if (typeof data.onClick === "function") {
        button.addEventListener("click", function (event) {
            data.onClick(event);
        });
    }

    return button;
}
