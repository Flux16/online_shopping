// admin-order-card.js (ТЗ №9) — карточка заказа в админ-панели.
// Показывает готовые статусы оплаты и стадии, передаёт orderId и выбранную стадию.

import { formatOrderDate, formatPrice } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";


export function createAdminOrderCard(props) {
    let data = props || {};
    let order = data.order || data;
    let orderId = data.orderId !== undefined ? data.orderId : order.id;
    let items = Array.isArray(data.items) ? data.items : (Array.isArray(order.items) ? order.items : []);
    let total = data.total !== undefined ? data.total : order.total;
    let createdAt = data.createdAt !== undefined ? data.createdAt : order.createdAt;
    let userEmail = data.userEmail !== undefined ? data.userEmail : order.userEmail;
    let paymentMethod = data.paymentMethod !== undefined ? data.paymentMethod : order.paymentMethod;
    let paymentText = data.paymentText !== undefined ? String(data.paymentText) : "Оплата: Н/Д";
    let paymentTone = data.paymentTone !== undefined ? String(data.paymentTone) : "status-unknown";
    let stage = data.stage === undefined ? null : data.stage;
    let stageText = data.stageText !== undefined ? String(data.stageText) : (stage === null ? "Н/Д" : String(stage));
    let stageTone = data.stageTone !== undefined
        ? String(data.stageTone)
        : "stage-" + (stage === null ? "unknown" : String(stage).toLowerCase());
    let statuses = Array.isArray(data.statuses) ? data.statuses : [];
    let selectedStage = data.selectedStage !== undefined
        ? String(data.selectedStage)
        : (stage === null ? "NEW" : String(stage));

    let card = document.createElement("div");
    card.className = "admin-order-card card";
    card.setAttribute("data-order-id", String(orderId));

    let head = document.createElement("div");
    head.className = "admin-order-head";

    let title = document.createElement("h3");
    title.textContent = "Заказ №" + orderId + " — " + formatPrice(Number(total));
    head.appendChild(title);

    head.appendChild(createStatusBadge({
        text: paymentText,
        tone: paymentTone,
        baseClass: "status-badge",
        className: ""
    }));

    card.appendChild(head);

    let meta = document.createElement("p");
    meta.className = "admin-order-meta";
    meta.textContent = "Дата: " + formatOrderDate(createdAt) +
        " • Покупатель: " + userEmail +
        " • Способ оплаты: " + paymentMethod +
        " • Сумма: " + formatPrice(Number(total));
    card.appendChild(meta);

    let itemsNode = document.createElement("p");
    itemsNode.className = "order-items";
    let lines = [];

    for (let i = 0; i < items.length; i++) {
        let item = items[i];
        lines.push(item.name + " × " + item.quantity + " = " + formatPrice(item.price * item.quantity));
    }

    itemsNode.textContent = lines.join("\n");
    card.appendChild(itemsNode);

    let stageRow = document.createElement("div");
    stageRow.className = "stage-row";

    let stageLabel = document.createElement("span");
    stageLabel.className = "stage-label";
    stageLabel.textContent = "Стадия обработки: ";
    stageRow.appendChild(stageLabel);

    stageRow.appendChild(createStatusBadge({
        text: stageText,
        className: "stage-badge",
        baseClass: "status-badge",
        tone: stageTone
    }));

    let stageSelect = document.createElement("select");
    stageSelect.className = "input stage-select";
    stageSelect.setAttribute("aria-label", "Стадия обработки заказа №" + orderId);

    for (let i = 0; i < statuses.length; i++) {
        let option = document.createElement("option");
        option.value = String(statuses[i]);
        option.textContent = String(statuses[i]);
        option.selected = String(statuses[i]) === selectedStage;
        stageSelect.appendChild(option);
    }

    stageRow.appendChild(stageSelect);

    stageRow.appendChild(createButton({
        text: "Применить стадию",
        variant: "primary",
        className: "btn-sm small-btn",
        disabled: data.orderAdminLoadError === true,
        onClick: function () {
            if (typeof data.onApplyStage === "function") {
                data.onApplyStage(orderId, stageSelect.value);
            }
        }
    }));

    card.appendChild(stageRow);
    return card;
}
