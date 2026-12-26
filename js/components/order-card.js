// order-card.js (ТЗ №9) — карточка заказа в истории покупателя.
// Использует только снимок заказа и готовые статусы; передаёт orderId действия.

import { formatOrderDate, formatPrice } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";


export function createOrderCard(props) {
    let data = props || {};
    let order = data.order || data;
    let orderId = data.orderId !== undefined ? data.orderId : order.id;
    let total = data.total !== undefined ? data.total : order.total;
    let createdAt = data.createdAt !== undefined ? data.createdAt : order.createdAt;
    let paymentMethod = data.paymentMethod !== undefined ? data.paymentMethod : order.paymentMethod;
    let items = Array.isArray(data.items) ? data.items : (Array.isArray(order.items) ? order.items : []);
    let paid = data.paid === undefined ? null : data.paid;
    let paymentStatusText = data.paymentStatusText !== undefined
        ? String(data.paymentStatusText)
        : (paid === null ? "Н/Д" : (paid ? "DEMO_PAID" : "DEMO_CREATED"));
    let paymentStatusTone = data.paymentStatusTone !== undefined
        ? String(data.paymentStatusTone)
        : (paid === true ? "order-paid" : "order-unpaid");
    let stageText = data.stageText !== undefined
        ? String(data.stageText)
        : (data.stage === null || data.stage === undefined ? "Н/Д" : String(data.stage));
    let stageTone = data.stageTone !== undefined
        ? String(data.stageTone)
        : "stage-" + (data.stage === null || data.stage === undefined ? "unknown" : String(data.stage).toLowerCase());
    let showPayButton = data.canPay !== undefined ? data.canPay === true : paid !== null;

    let card = document.createElement("div");
    card.className = "order-card card";
    card.setAttribute("data-order-id", String(orderId));

    let title = document.createElement("h3");
    title.textContent = "Заказ №" + orderId + " — " + formatPrice(Number(total));
    card.appendChild(title);

    let date = document.createElement("p");
    date.textContent = "Дата: " + formatOrderDate(createdAt);
    card.appendChild(date);

    let itemsNode = document.createElement("p");
    itemsNode.className = "order-items";
    let lines = [];

    for (let i = 0; i < items.length; i++) {
        let item = items[i];
        lines.push(item.name + " × " + item.quantity + " = " + formatPrice(item.price * item.quantity));
    }

    itemsNode.textContent = lines.join("\n");
    card.appendChild(itemsNode);

    let payment = document.createElement("p");
    payment.appendChild(document.createTextNode(
        "Оплата: " + paymentMethod + " • Сумма: " + formatPrice(Number(total)) + " • Статус: "
    ));
    payment.appendChild(createStatusBadge({
        text: paymentStatusText,
        tone: paymentStatusTone,
        baseClass: "",
        className: ""
    }));
    card.appendChild(payment);

    let stageLine = document.createElement("p");
    stageLine.className = "order-stage";
    stageLine.appendChild(document.createTextNode("Стадия обработки: "));
    stageLine.appendChild(createStatusBadge({
        text: stageText,
        className: "stage-badge",
        baseClass: "status-badge",
        tone: stageTone
    }));
    card.appendChild(stageLine);

    let paymentTransaction = data.paymentTransaction || null;

    if (paid === true && paymentTransaction !== null && typeof paymentTransaction === "object") {
        let info = document.createElement("p");
        info.className = "hint";
        info.textContent = "Банковская операция №" + paymentTransaction.id +
            " • проценты: " + formatPrice(paymentTransaction.interest);
        card.appendChild(info);
    }

    if (showPayButton) {
        card.appendChild(createButton({
            text: paid === true ? "Оплатить повторно" : "Оплатить",
            variant: "success",
            className: "pay-order-btn",
            onClick: function () {
                if (typeof data.onPay === "function") {
                    data.onPay(orderId);
                }
            }
        }));
    }

    return card;
}
