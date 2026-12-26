// orders-page.js (ТЗ №9) — история заказов покупателя.
// Карточки OrderCard строятся по готовым данным заказов, статусы и оплата
// приходят вычисленными; пустая история показывается через EmptyState.

import { createEmptyState } from "../components/empty-state.js";
import { createNotification } from "../components/notification.js";
import { createOrderCard } from "../components/order-card.js";


export function createOrdersPage(actions) {
    let root = document.createElement("div");
    root.id = "view-orders";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "История заказов";
    panel.appendChild(title);

    let statusSlot = document.createElement("div");
    statusSlot.className = "orders-status-slot";
    panel.appendChild(statusSlot);

    let ordersList = document.createElement("div");
    ordersList.id = "orders-list";
    ordersList.className = "orders-list";
    panel.appendChild(ordersList);
    root.appendChild(panel);

    function setStatus(node) {
        statusSlot.replaceChildren(node);
    }

    function renderOrders(view) {
        ordersList.replaceChildren();

        if (!view.isLoggedIn || view.profile === null) {
            setStatus(createNotification({
                id: "orders-message",
                text: "История доступна только после учебного входа.",
                tone: "error"
            }));
            return;
        }

        if (view.ordersLoadError) {
            setStatus(createNotification({
                id: "orders-message",
                text: "Не удалось прочитать заказы (os_orders). История недоступна, данные не перезаписаны.",
                tone: "error"
            }));
            return;
        }

        if (view.cards.length === 0) {
            setStatus(createEmptyState({
                id: "orders-message",
                className: "hint",
                text: "У вас пока нет заказов."
            }));
            return;
        }

        setStatus(createNotification({
            id: "orders-message",
            className: "hint",
            text: "Всего заказов: " + view.cards.length,
            tone: "info"
        }));

        let cards = [];

        for (let i = 0; i < view.cards.length; i++) {
            let cardData = view.cards[i];
            let order = cardData.order;

            cards.push(createOrderCard({
                orderId: order.id,
                total: order.total,
                createdAt: order.createdAt,
                paymentMethod: order.paymentMethod,
                items: order.items,
                paid: cardData.paid,
                stage: cardData.stage,
                paymentTransaction: cardData.paymentTransaction,
                onPay: function (orderId) {
                    actions.payOrder(orderId);
                }
            }));
        }

        ordersList.replaceChildren(...cards);
    }

    return {
        element: root,
        ordersList: ordersList,
        renderOrders: renderOrders
    };
}
