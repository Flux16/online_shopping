// footer.js (ТЗ №9) — общая короткая подпись магазина.
// Создаётся один раз как часть постоянной оболочки.


export function createFooter(props) {
    let data = props || {};
    let footer = document.createElement("footer");
    footer.className = "footer";

    let line = document.createElement("p");
    line.textContent = data.text !== undefined
        ? String(data.text)
        : "Online Shopping Frontend v9.0 — учебный проект. Все оплаты и счета являются имитацией.";
    footer.appendChild(line);
    return footer;
}
