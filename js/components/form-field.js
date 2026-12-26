// form-field.js (ТЗ №9) — общий компонент поля формы: подпись,
// тип, уникальный ID, значение и необязательное сообщение ошибки.


let fieldSequence = 0;
let reservedIds = typeof Set === "function" ? new Set() : null;


function nextFieldId(prefix) {
    let id = "";

    do {
        fieldSequence++;
        id = (prefix || "field") + "-" + fieldSequence;
    } while ((reservedIds !== null && reservedIds.has(id)) || document.getElementById(id) !== null);

    return id;
}


function reserveId(requestedId) {
    let id = requestedId === undefined || requestedId === null || String(requestedId).trim() === ""
        ? ""
        : String(requestedId).trim();

    if (id === "") {
        id = nextFieldId("field");
    } else if ((reservedIds !== null && reservedIds.has(id)) || document.getElementById(id) !== null) {
        let base = id;
        let suffix = 2;

        do {
            id = base + "-" + suffix;
            suffix++;
        } while ((reservedIds !== null && reservedIds.has(id)) || document.getElementById(id) !== null);
    }

    if (reservedIds !== null) {
        reservedIds.add(id);
    }

    return id;
}


export function createFormField(props) {
    let data = props || {};
    let label = document.createElement("label");
    let className = data.className === undefined || data.className === null ? "" : String(data.className).trim();
    label.className = ["form-field", className].filter(function (part) {
        return part !== "";
    }).join(" ");

    let caption = document.createElement("span");
    caption.className = "form-field-label";
    caption.textContent = data.label === undefined || data.label === null ? "" : String(data.label);
    label.appendChild(caption);

    let id = reserveId(data.id);
    let control;
    let type = data.type === undefined || data.type === null ? "text" : String(data.type);

    if (type === "select") {
        control = document.createElement("select");
        control.className = "input";
        let options = Array.isArray(data.options) ? data.options : [];

        for (let i = 0; i < options.length; i++) {
            let option = document.createElement("option");
            let item = options[i];

            if (item !== null && typeof item === "object") {
                option.value = String(item.value === undefined ? "" : item.value);
                option.textContent = String(item.label === undefined ? item.value : item.label);
            } else {
                option.value = String(item);
                option.textContent = String(item);
            }

            control.appendChild(option);
        }

        if (data.value !== undefined && data.value !== null) {
            control.value = String(data.value);
        }
    } else {
        control = document.createElement("input");
        control.className = "input";
        control.type = type;

        if (data.value !== undefined && data.value !== null) {
            control.value = String(data.value);
        }

        if (data.placeholder !== undefined && data.placeholder !== null) {
            control.placeholder = String(data.placeholder);
        }

        if (data.inputmode !== undefined && data.inputmode !== null) {
            control.setAttribute("inputmode", String(data.inputmode));
        }

        if (data.min !== undefined && data.min !== null) {
            control.min = String(data.min);
        }

        if (data.max !== undefined && data.max !== null) {
            control.max = String(data.max);
        }

        if (data.step !== undefined && data.step !== null) {
            control.step = String(data.step);
        }
    }

    control.id = id;

    if (data.name) {
        control.name = String(data.name);
    }

    if (data.required === true) {
        control.required = true;
    }

    if (data.disabled === true) {
        control.disabled = true;
    }

    if (data.inputClassName) {
        control.className = ["input", String(data.inputClassName)].join(" ");
    }

    if (data.autocomplete) {
        control.setAttribute("autocomplete", String(data.autocomplete));
    }

    if (data.ariaLabel) {
        control.setAttribute("aria-label", String(data.ariaLabel));
    }

    label.appendChild(control);

    if (data.error !== undefined && data.error !== null && String(data.error) !== "") {
        let error = document.createElement("span");
        error.className = "field-error message status-error";
        error.setAttribute("role", "alert");
        error.textContent = String(data.error);
        label.appendChild(error);
    }

    return label;
}
