// format.js (дополнительный модуль ТЗ №7) — форматирование цен,
// среднего чека и дат заказов.


export function formatPrice(value) {
    return value.toLocaleString("ru-RU") + " ₽";
}


export function formatAverage(value) {
    return value.toLocaleString("ru-RU", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ₽";
}


export function formatOrderDate(value) {
    let date = new Date(value);

    if (isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString("ru-RU");
}
