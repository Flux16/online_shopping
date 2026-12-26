// metric-card.js (ТЗ №9) — карточка готового показателя аналитики.
// Повторно используется для товаров, заказов, продаж, среднего чека и единиц.


export function createMetricCard(props) {
    let data = props || {};
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();
    let card = document.createElement("div");
    card.className = ["stat-card", "card", className].filter(function (part) {
        return part !== "";
    }).join(" ");

    let label = document.createElement("span");
    label.textContent = data.label === undefined || data.label === null ? "" : String(data.label);
    card.appendChild(label);

    let value = document.createElement("strong");
    if (data.id) {
        value.id = String(data.id);
    }

    let valueText = data.valueText === undefined || data.valueText === null ? "" : String(data.valueText);
    let unit = data.unit === undefined || data.unit === null ? "" : String(data.unit).trim();
    value.textContent = unit === "" ? valueText : valueText + " " + unit;
    card.appendChild(value);
    return card;
}
