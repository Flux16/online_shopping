// #7 / #5 / #6: административный допуск, стадии обработки заказов и таблица админ-заказов.
// Чистые функции над переданными заказами, стадиями и банком.
// Сохранение стадий выполняет store.commitOrderAdmin().

import {
    FULFILLMENT_NEW,
    FULFILLMENT_NEXT,
    FULFILLMENT_PROCESSING,
    FULFILLMENT_STATUSES
} from "./constants.js";
import { isValidFulfillmentStatus } from "./validators.js";
import { isOrderPaid } from "./bank.js";

// #5: стадия заказа из os_order_admin
export function orderFulfillmentStatus(orderAdmin, orderId) {
    for (let i = 0; i < orderAdmin.length; i++) {
        if (orderAdmin[i].orderId === orderId) {
            return orderAdmin[i].fulfillmentStatus;
        }
    }

    return FULFILLMENT_NEW;
}

// #5: копия стадий заказов
export function copyOrderAdmin(orderAdmin) {
    let result = [];

    for (let i = 0; i < orderAdmin.length; i++) {
        result.push({
            orderId: orderAdmin[i].orderId,
            fulfillmentStatus: orderAdmin[i].fulfillmentStatus
        });
    }

    return result;
}

// #5 / #6: проверка структуры os_order_admin при загрузке
export function parseOrderAdmin(parsed) {
    let seenIds = [];
    let loaded = [];

    for (let i = 0; i < parsed.length; i++) {
        let record = parsed[i];

        if (record === null ||
            typeof record !== "object" ||
            !Number.isInteger(record.orderId) ||
            record.orderId <= 0 ||
            !isValidFulfillmentStatus(record.fulfillmentStatus) ||
            seenIds.indexOf(record.orderId) !== -1) {
            return { ok: false, records: [] };
        }

        seenIds.push(record.orderId);
        loaded.push({ orderId: record.orderId, fulfillmentStatus: record.fulfillmentStatus });
    }

    return { ok: true, records: loaded };
}

// #5: проверка прав администратора
export function checkAdminAccess(input) {
    if (!input.isLoggedIn || input.profile === null) {
        return { ok: false, message: "Действие доступно только после учебного входа." };
    }

    if (!input.isAdmin) {
        return { ok: false, message: "Действие доступно только в режиме администратора." };
    }

    return { ok: true, message: "" };
}

// #5: смена стадии обработки заказа (только вперёд, только для оплаченного PROCESSING)
export function changeOrderStage(input) {
    let access = checkAdminAccess(input);

    if (!access.ok) {
        return { ok: false, nextOrderAdmin: null, message: access.message, isError: true };
    }

    if (input.orderAdminLoadError) {
        return {
            ok: false,
            nextOrderAdmin: null,
            message: "Стадии обработки (os_order_admin) повреждены. Изменения заблокированы.",
            isError: true
        };
    }

    if (input.ordersLoadError) {
        return {
            ok: false,
            nextOrderAdmin: null,
            message: "Заказы (os_orders) не прочитаны. Изменения заблокированы.",
            isError: true
        };
    }

    if (!isValidFulfillmentStatus(input.newStatus)) {
        return { ok: false, nextOrderAdmin: null, message: "Неизвестная стадия обработки.", isError: true };
    }

    if (input.bankLoadError) {
        return {
            ok: false,
            nextOrderAdmin: null,
            message: "Нельзя менять стадию: банковские данные повреждены, статус оплаты неизвестен.",
            isError: true
        };
    }

    let order = input.order;
    let current = orderFulfillmentStatus(input.orderAdmin, order.id);

    if (input.newStatus === current) {
        return {
            ok: false,
            nextOrderAdmin: null,
            message: "Заказ №" + order.id + " уже в стадии " + current + ".",
            isError: false
        };
    }

    let paid = isOrderPaid(order, input.bank, input.bankLoadError);

    if (input.newStatus === FULFILLMENT_PROCESSING && !paid) {
        return {
            ok: false,
            nextOrderAdmin: null,
            message: "Нельзя перевести заказ №" + order.id + " в PROCESSING: заказ не оплачен.",
            isError: true
        };
    }

    let allowed = FULFILLMENT_NEXT[current];

    if (allowed === undefined || allowed.indexOf(input.newStatus) === -1) {
        return {
            ok: false,
            nextOrderAdmin: null,
            message: "Недопустимый переход стадии для заказа №" + order.id + ": " + current + " → " + input.newStatus + ". Обратные переходы запрещены.",
            isError: true
        };
    }

    let next = copyOrderAdmin(input.orderAdmin);
    let index = -1;

    for (let i = 0; i < next.length; i++) {
        if (next[i].orderId === order.id) {
            index = i;
            break;
        }
    }

    if (index === -1) {
        next.push({ orderId: order.id, fulfillmentStatus: input.newStatus });
    } else {
        next[index].fulfillmentStatus = input.newStatus;
    }

    return {
        ok: true,
        nextOrderAdmin: next,
        message: "Заказ №" + order.id + ": стадия изменена " + current + " → " + input.newStatus + ".",
        isError: false
    };
}

// #5 / #6: подготовка данных для таблицы админ-заказов (фильтры и предупреждения)
export function describeAdminOrdersView(input) {
    if (!input.isAdmin) {
        return { message: "Режим администратора не включён.", isError: true, cards: [], total: 0 };
    }

    if (input.ordersLoadError) {
        return {
            message: "Не удалось прочитать заказы (os_orders). Таблица недоступна, данные не перезаписаны.",
            isError: true,
            cards: [],
            total: 0
        };
    }

    let sorted = input.orders.slice();
    sorted.sort(function (a, b) {
        return b.id - a.id;
    });

    let list = [];

    for (let i = 0; i < sorted.length; i++) {
        let order = sorted[i];
        let paid = input.bankLoadError ? null : isOrderPaid(order, input.bank, input.bankLoadError);
        let stage = input.orderAdminLoadError ? null : orderFulfillmentStatus(input.orderAdmin, order.id);

        if (input.paidFilter === "paid" && paid !== true) {
            continue;
        }

        if (input.paidFilter === "unpaid" && paid !== false) {
            continue;
        }

        if (input.stageFilter !== "all" && stage !== input.stageFilter) {
            continue;
        }

        list.push({ order: order, paid: paid, stage: stage });
    }

    let warnings = [];

    if (input.bankLoadError) {
        warnings.push("банковские данные (os_bank) повреждены — статус оплаты недоступен");
    }

    if (input.orderAdminLoadError) {
        warnings.push("стадии обработки (os_order_admin) повреждены — смена стадий заблокирована");
    }

    let prefix = warnings.length > 0 ? "Внимание: " + warnings.join("; ") + ". " : "";

    if (list.length === 0) {
        return {
            message: prefix + "Заказов не найдено.",
            isError: warnings.length > 0,
            cards: [],
            total: sorted.length
        };
    }

    return {
        message: prefix + "Показано заказов: " + list.length + " из " + sorted.length + ".",
        isError: warnings.length > 0,
        cards: list,
        total: sorted.length
    };
}

// #5: список допустимых стадий (для select в админ-заказах)
export function fulfillmentStatuses() {
    return FULFILLMENT_STATUSES;
}
