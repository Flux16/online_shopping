// orders.js (ТЗ №7) — создание заказа со снимком данных
// и чтение истории заказов.


import { ORDER_STATUS_CREATED } from "./constants.js";
import { isValidOrder } from "./validators.js";


export function currentUserOrders(orders, profile) {
    let result = [];

    if (profile === null) {
        return result;
    }

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].userEmail.toLowerCase() === profile.email) {
            result.push(orders[i]);
        }
    }

    result.sort(function (a, b) {
        return b.id - a.id;
    });

    return result;
}


export function filterValidOrders(parsed) {
    let valid = [];
    let invalid = false;

    for (let i = 0; i < parsed.length; i++) {
        if (isValidOrder(parsed[i])) {
            valid.push(parsed[i]);
        } else {
            invalid = true;
        }
    }

    return { orders: valid, hasInvalid: invalid };
}


export function findOrderById(orders, id) {
    for (let i = 0; i < orders.length; i++) {
        if (orders[i].id === id) {
            return orders[i];
        }
    }

    return null;
}


export function nextOrderId(orders) {
    let maxId = 0;

    for (let i = 0; i < orders.length; i++) {
        if (orders[i].id > maxId) {
            maxId = orders[i].id;
        }
    }

    return maxId + 1;
}


export function validateCheckoutForm(input) {
    if (!input.loggedIn || input.profile === null) {
        return { ok: false, message: "Для оформления заказа выполните учебный вход." };
    }

    if (input.cartLength === 0) {
        return { ok: false, message: "Добавьте товары в корзину." };
    }

    if (input.checkoutData === null) {
        return {
            ok: false,
            message: "В корзине есть недоступные или некорректные позиции. Удалите их или восстановите товар — заказ не создан."
        };
    }

    let recipientName = input.recipientName.trim();

    if (recipientName.length < 2) {
        return { ok: false, message: "Имя получателя должно содержать не менее 2 символов." };
    }

    let address = input.address.trim();

    if (address.length < 5) {
        return { ok: false, message: "Адрес доставки должен содержать не менее 5 символов." };
    }

    if (input.paymentMethod !== "Debit" && input.paymentMethod !== "Credit") {
        return { ok: false, message: "Выберите способ оплаты Debit или Credit." };
    }

    return { ok: true };
}


export function buildOrder(orders, profile, checkoutData, paymentMethod) {
    let items = [];

    for (let i = 0; i < checkoutData.items.length; i++) {
        let item = checkoutData.items[i];
        items.push({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        });
    }

    return {
        id: nextOrderId(orders),
        createdAt: new Date().toISOString(),
        userEmail: profile.email,
        items: items,
        total: checkoutData.total,
        paymentMethod: paymentMethod,
        status: ORDER_STATUS_CREATED
    };
}
