// #7 / #5 / #6: аналитика по снимкам оплаченных заказов.
// Проценты, пополнения и погашения долга не являются продажами:
// продажи считаются только по заказам с банковской операцией PAYMENT_DEBIT / PAYMENT_CREDIT.

import { isOrderPaid } from "./bank.js";

// #5 / #6: число проданных единиц товара (-1, если данные недоступны)
export function countSoldUnits(productId, input) {
    if (input.ordersLoadError || input.bankLoadError) {
        return -1;
    }

    let units = 0;

    for (let i = 0; i < input.orders.length; i++) {
        let order = input.orders[i];

        if (!isOrderPaid(order, input.bank, input.bankLoadError)) {
            continue;
        }

        for (let j = 0; j < order.items.length; j++) {
            let item = order.items[j];

            if (item !== null && typeof item === "object" &&
                item.productId === productId &&
                Number.isInteger(item.quantity) && item.quantity > 0) {
                units = units + item.quantity;
            }
        }
    }

    return units;
}

// #5: расчёт показателей аналитики
export function computeAnalytics(input) {
    let catalog = input.catalog;
    let orders = input.orders;
    let active = 0;
    let archived = 0;

    for (let i = 0; i < catalog.products.length; i++) {
        if (catalog.products[i].isArchived) {
            archived++;
        } else {
            active++;
        }
    }

    let totalOrders = orders.length;
    let paidOrders = 0;
    let sales = 0;
    let units = 0;
    let grouped = [];
    let groupedKeys = [];

    for (let i = 0; i < orders.length; i++) {
        let order = orders[i];

        if (!isOrderPaid(order, input.bank, input.bankLoadError)) {
            continue;
        }

        paidOrders++;
        sales = sales + order.total;

        for (let j = 0; j < order.items.length; j++) {
            let item = order.items[j];

            if (item === null || typeof item !== "object" ||
                !Number.isInteger(item.productId) || item.productId <= 0 ||
                !Number.isInteger(item.quantity) || item.quantity <= 0) {
                continue;
            }

            units = units + item.quantity;

            let key = String(item.productId);
            let index = groupedKeys.indexOf(key);

            if (index === -1) {
                groupedKeys.push(key);
                grouped.push({
                    productId: item.productId,
                    name: typeof item.name === "string" ? item.name : "Товар ID " + item.productId,
                    quantity: item.quantity
                });
            } else {
                grouped[index].quantity = grouped[index].quantity + item.quantity;
            }
        }
    }

    let unpaidOrders = totalOrders - paidOrders;
    let average = paidOrders === 0 ? 0 : sales / paidOrders;

    grouped.sort(function (a, b) {
        if (b.quantity !== a.quantity) {
            return b.quantity - a.quantity;
        }

        return a.productId - b.productId;
    });

    return {
        active: active,
        archived: archived,
        totalOrders: totalOrders,
        paidOrders: paidOrders,
        unpaidOrders: unpaidOrders,
        sales: sales,
        average: average,
        units: units,
        top: grouped.slice(0, 5)
    };
}

// #5 / #6: список повреждённых источников для сообщения аналитики
export function getAnalyticsErrors(input) {
    let errors = [];

    if (input.catalogLoadError) {
        errors.push("каталог (os_catalog)");
    }

    if (input.ordersLoadError) {
        errors.push("заказы (os_orders)");
    }

    if (input.bankLoadError) {
        errors.push("банк (os_bank)");
    }

    return errors;
}
