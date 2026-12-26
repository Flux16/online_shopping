// status-badge.js (ТЗ №9) — общий компонент готовой статусной метки.
// Текст и вид статуса вычисляются снаружи.


export function createStatusBadge(props) {
    let data = props || {};
    let badge = document.createElement("span");
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();
    let baseClass = data.baseClass === undefined ? "status-badge" : String(data.baseClass).trim();
    let tone = data.tone === undefined || data.tone === null ? "" : String(data.tone).trim();

    badge.className = [className, baseClass, tone]
        .filter(function (part) {
            return part !== "";
        })
        .join(" ");

    if (data.id) {
        badge.id = String(data.id);
    }

    if (data.title) {
        badge.title = String(data.title);
    }

    badge.textContent = data.text === undefined || data.text === null ? "" : String(data.text);
    return badge;
}
