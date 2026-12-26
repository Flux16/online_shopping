// presentation.js (ТЗ №9) — общие функции представления, не изменяющие данные.


export function productEmoji(product) {
    let name = product.name.toLowerCase();

    if (name.indexOf("ноутбук") !== -1) {
        return "🖥️";
    }

    if (name.indexOf("телефон") !== -1) {
        return "☎️";
    }

    if (name.indexOf("наушник") !== -1) {
        return "🎵";
    }

    if (name.indexOf("мышь") !== -1 || name.indexOf("мышк") !== -1) {
        return "🐭";
    }

    if (name.indexOf("футболк") !== -1) {
        return "👚";
    }

    if (name.indexOf("куртк") !== -1) {
        return "🥼";
    }

    if (name.indexOf("джинс") !== -1) {
        return "🩳";
    }

    if (name.indexOf("чайник") !== -1) {
        return "🍵";
    }

    if (name.indexOf("ламп") !== -1) {
        return "🔦";
    }

    if (name.indexOf("кружк") !== -1) {
        return "🥤";
    }

    if (product.category === "Электроника") {
        return "🔋";
    }

    if (product.category === "Одежда") {
        return "🎩";
    }

    if (product.category === "Дом") {
        return "🛋️";
    }

    return "📦";
}
