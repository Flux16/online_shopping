// bank-account-card.js (ТЗ №9) — карточка счёта или показателя банка.
// Для Debit и Credit используются разные подписи, варианты и готовые значения.


export function createBankAccountCard(props) {
    let data = props || {};
    let variant = data.variant === undefined || data.variant === null ? "" : String(data.variant).trim();
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();
    let card = document.createElement("div");

    card.className = ["bank-card", "card", variant === "" ? "" : "bank-card-" + variant, className]
        .filter(function (part) {
            return part !== "";
        })
        .join(" ");

    let label = document.createElement("span");
    label.textContent = data.label === undefined || data.label === null ? "" : String(data.label);
    card.appendChild(label);

    let value = document.createElement("strong");
    if (data.valueId) {
        value.id = String(data.valueId);
    }
    value.textContent = data.valueText === undefined || data.valueText === null ? "" : String(data.valueText);
    card.appendChild(value);

    if (data.availableText !== undefined && data.availableText !== null && String(data.availableText) !== "") {
        let available = document.createElement("span");
        available.className = "bank-card-detail";
        available.textContent = (data.availableLabel || "Доступно") + ": " + String(data.availableText);
        card.appendChild(available);
    }

    if (data.debtText !== undefined && data.debtText !== null && String(data.debtText) !== "") {
        let debt = document.createElement("span");
        debt.className = "bank-card-detail";
        debt.textContent = (data.debtLabel || "Долг") + ": " + String(data.debtText);
        card.appendChild(debt);
    }

    return card;
}
