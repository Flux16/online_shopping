// #7 / #1–3 / #5: общие функции форматирования для сообщений и интерфейса.
// Чистые функции без DOM и состояния: одна реализация на всё приложение.

// #1–3: форматирование цены в рублях
export function formatPrice(value) {
    return value.toLocaleString("ru-RU") + " ₽";
}

// #5: форматирование среднего чека
export function formatAverage(value) {
    return value.toLocaleString("ru-RU", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ₽";
}

// #1–3: форматирование даты заказа
export function formatOrderDate(value) {
    let date = new Date(value);

    if (isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString("ru-RU");
}
