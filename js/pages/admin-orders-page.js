// admin-orders-page.js (ТЗ №9) — заказы в админ-панели: фильтры на FormField,
// карточки AdminOrderCard со StatusBadge и выбором стадии обработки.
// Данные и допустимость действий приходят готовыми; страница только отображает.

import { createAdminOrderCard } from "../components/admin-order-card.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createNotification } from "../components/notification.js";


export function createAdminOrdersPage(actions) {
    let root = document.createElement("div");
    root.id = "view-admin-orders";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "Заказы";
    panel.appendChild(title);

    let hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Оплата определяется только по банковской истории PAYMENT_DEBIT / PAYMENT_CREDIT. Вручную отметить заказ оплаченным нельзя.";
    panel.appendChild(hint);

    let statusSlot = document.createElement("div");
    statusSlot.className = "admin-orders-status-slot";
    panel.appendChild(statusSlot);

    let filterFields = document.createElement("div");
    filterFields.className = "fields";

    let paidFilterField = createFormField({
        id: "orders-paid-filter",
        label: "Оплата",
        type: "select",
        options: [
            { value: "all", label: "Все" },
            { value: "paid", label: "Оплаченные" },
            { value: "unpaid", label: "Неоплаченные" }
        ]
    });
    let stageFilterField = createFormField({
        id: "orders-stage-filter",
        label: "Стадия обработки",
        type: "select",
        options: [
            { value: "all", label: "Все" },
            { value: "NEW", label: "NEW — новый" },
            { value: "PROCESSING", label: "PROCESSING — в обработке" },
            { value: "SHIPPED", label: "SHIPPED — отправлен" },
            { value: "COMPLETED", label: "COMPLETED — завершён" }
        ]
    });
    filterFields.appendChild(paidFilterField);
    filterFields.appendChild(stageFilterField);
    panel.appendChild(filterFields);

    let ordersPaidFilter = paidFilterField.querySelector("#orders-paid-filter");
    let ordersStageFilter = stageFilterField.querySelector("#orders-stage-filter");

    ordersPaidFilter.addEventListener("change", function () {
        actions.changeOrdersFilter();
    });

    ordersStageFilter.addEventListener("change", function () {
        actions.changeOrdersFilter();
    });

    let adminOrdersList = document.createElement("div");
    adminOrdersList.id = "admin-orders-list";
    adminOrdersList.className = "admin-orders";
    panel.appendChild(adminOrdersList);

    root.appendChild(panel);

    function setStatus(node) {
        statusSlot.replaceChildren(node);
    }

    function renderAdminOrders(view) {
        adminOrdersList.replaceChildren();

        if (!view.isAdmin) {
            setStatus(createNotification({
                id: "admin-orders-message",
                text: "Режим администратора не включён.",
                tone: "error"
            }));
            return;
        }

        if (view.ordersLoadError) {
            setStatus(createNotification({
                id: "admin-orders-message",
                text: "Не удалось прочитать заказы (os_orders). Таблица недоступна, данные не перезаписаны.",
                tone: "error"
            }));
            return;
        }

        if (view.cards.length === 0 && !view.isError && view.message === "Заказов не найдено.") {
            setStatus(createEmptyState({
                id: "admin-orders-message",
                className: "hint",
                text: view.message
            }));
        } else if (view.message !== "") {
            setStatus(createNotification({
                id: "admin-orders-message",
                text: view.message,
                tone: view.isError ? "error" : "success"
            }));
        } else {
            setStatus(createNotification({
                id: "admin-orders-message",
                text: "",
                tone: "error"
            }));
        }

        let stageOptions = Array.isArray(view.statuses) ? view.statuses : [];
        let defaultStage = view.newStage === undefined ? "NEW" : view.newStage;
        let cards = [];

        for (let i = 0; i < view.cards.length; i++) {
            let cardData = view.cards[i];
            let order = cardData.order;
            let paid = cardData.paid;

            cards.push(createAdminOrderCard({
                orderId: order.id,
                total: order.total,
                createdAt: order.createdAt,
                userEmail: order.userEmail,
                paymentMethod: order.paymentMethod,
                items: order.items,
                paid: paid,
                paymentText: paid === null
                    ? "Оплата: Н/Д"
                    : (paid ? "Оплачен · DEMO_PAID" : "Не оплачен · DEMO_CREATED"),
                paymentTone: paid === null
                    ? "status-unknown"
                    : (paid ? "status-paid" : "status-unpaid"),
                stage: cardData.stage,
                statuses: stageOptions,
                selectedStage: cardData.stage === null ? defaultStage : cardData.stage,
                orderAdminLoadError: view.orderAdminLoadError === true,
                onApplyStage: function (orderId, newStage) {
                    actions.applyOrderStage(orderId, newStage);
                }
            }));
        }

        adminOrdersList.replaceChildren(...cards);
    }

    return {
        element: root,
        ordersPaidFilter: ordersPaidFilter,
        ordersStageFilter: ordersStageFilter,
        adminOrdersList: adminOrdersList,
        renderAdminOrders: renderAdminOrders
    };
}
