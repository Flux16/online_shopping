// transaction-row.js (ТЗ №9) — строка истории банковских операций.
// Показывает дату, вид операции, сумму, статус и прежние поля остатков.

import { formatOrderDate, formatPrice } from "../format.js";
import { createStatusBadge } from "./status-badge.js";


export function createTransactionRow(props) {
    let data = props || {};
    let row = document.createElement("div");
    row.className = "transaction-row";

    let type = document.createElement("span");
    type.className = "transaction-type";
    let typeLabel = data.typeLabel !== undefined ? String(data.typeLabel) : String(data.type || "");
    type.textContent = data.id !== undefined && data.id !== null
        ? "№" + data.id + " • " + typeLabel
        : typeLabel;
    row.appendChild(type);

    let amount = document.createElement("span");
    amount.className = "transaction-amount";
    let amountValue = Number(data.amount);
    let interest = Number(data.interest) || 0;
    amount.textContent = formatPrice(amountValue) +
        (interest > 0 ? " • проценты " + formatPrice(interest) : "");
    row.appendChild(amount);

    let statusText = data.statusText !== undefined ? String(data.statusText) : "Успешно";
    let statusTone = data.statusTone !== undefined ? String(data.statusTone) : "status-paid";
    row.appendChild(createStatusBadge({
        text: statusText,
        className: "transaction-status",
        baseClass: "status-badge",
        tone: statusTone
    }));

    let after = document.createElement("span");
    after.className = "transaction-after";
    after.textContent = "Debit: " + formatPrice(Number(data.debitAfter)) +
        " • Долг: " + formatPrice(Number(data.debtAfter)) +
        " • " + formatOrderDate(data.createdAt);
    row.appendChild(after);

    return row;
}
