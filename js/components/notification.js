// notification.js (ТЗ №9) — общий компонент сообщения об успехе,
// ошибке или нейтрального информационного сообщения.


export function createNotification(props) {
    let data = props || {};
    let tone = data.tone === undefined ? "error" : String(data.tone);
    let dismissible = data.dismissible === true;
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();

    if (dismissible) {
        let box = document.createElement("div");
        box.className = ["message", "notification", className].filter(function (part) {
            return part !== "";
        }).join(" ");
        if (data.id) {
            box.id = String(data.id);
        }
        box.setAttribute("role", data.role || "alert");

        let text = document.createElement("span");
        text.className = "notification-text";
        box.appendChild(text);

        let close = document.createElement("button");
        close.type = "button";
        close.className = "btn btn-ghost btn-sm notification-close";
        close.textContent = "×";
        close.setAttribute("aria-label", "Закрыть уведомление");

        close.addEventListener("click", function () {
            updateNotification(box, "", true);
            box.hidden = true;

            if (typeof data.onClose === "function") {
                data.onClose();
            }
        });

        box.appendChild(close);
        applyTone(box, tone);
        text.textContent = data.text === undefined || data.text === null ? "" : String(data.text);
        box.hidden = text.textContent === "";
        return box;
    }

    let element = document.createElement("p");
    element.className = ["message", className].filter(function (part) {
        return part !== "";
    }).join(" ");
    if (data.id) {
        element.id = String(data.id);
    }
    element.setAttribute("role", data.role || "alert");
    element.hidden = data.hidden === true;
    applyTone(element, tone);
    element.textContent = data.text === undefined || data.text === null ? "" : String(data.text);
    return element;
}


function applyTone(element, tone) {
    element.classList.remove("ok", "status-success", "status-error");

    if (tone === "success") {
        element.classList.add("ok", "status-success");
    } else if (tone === "info") {
        element.classList.add("info");
    } else {
        element.classList.add("status-error");
    }
}


export function updateNotification(element, text, isError) {
    if (element === null || element === undefined) {
        return;
    }

    let message = text === undefined || text === null ? "" : String(text);
    let target = element.querySelector(".notification-text");

    if (target === null) {
        target = element;
    }

    target.textContent = message;
    element.classList.remove("status-error", "ok", "status-success", "info");

    if (message !== "" && isError === false) {
        element.classList.add("ok", "status-success");
    } else {
        element.classList.add("status-error");
    }

    if (element.classList.contains("notification")) {
        element.hidden = message === "";
    }
}
