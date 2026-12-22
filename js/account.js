// #7 / #1–3 / #4 / #5 / #6: учебный профиль, регистрация, вход и выход.
// Чистые проверки и нормализация профиля + логика Google-токена.
// Временные флаги входа (isLoggedIn) и сохранённый профиль меняет store.

import { isValidEmailText, isValidGooglePayload } from "./validators.js";

// #4: нормализация профиля
export function normalizeProfile(raw) {
    if (raw === null || typeof raw !== "object") {
        return null;
    }

    if (typeof raw.name !== "string" || typeof raw.email !== "string") {
        return null;
    }

    let name = raw.name.trim();
    let email = raw.email.trim().toLowerCase();

    if (name.length < 2 || !isValidEmailText(email)) {
        return null;
    }

    return { name: name, email: email };
}

// #6: копия профиля
export function copyProfile(item) {
    return { name: item.name, email: item.email };
}

// #4 / #6: проверка данных регистрации (без записи)
export function registerAccount(input) {
    let name = input.name.trim();
    let email = input.email.trim().toLowerCase();

    if (name.length < 2) {
        return {
            ok: false,
            target: "register",
            message: "Имя должно содержать не менее 2 символов."
        };
    }

    if (email === "" || input.emailValid !== true) {
        return {
            ok: false,
            target: "register",
            message: "Введите корректный email."
        };
    }

    if (input.profileLoadError) {
        return {
            ok: false,
            target: "register",
            message: "Сохранённый профиль (os_profile) повреждён. Регистрация недоступна, данные не перезаписаны."
        };
    }

    if (input.savedProfile !== null) {
        if (input.savedProfile.email === email) {
            return {
                ok: false,
                target: "register",
                fillLoginEmail: input.savedProfile.email,
                message: "Профиль с email " + email + " уже существует. Войдите под ним."
            };
        }

        return {
            ok: false,
            target: "register",
            fillLoginEmail: input.savedProfile.email,
            message: "В этом браузере уже сохранён один учебный профиль (" + input.savedProfile.email + "). Новый профиль не создан."
        };
    }

    return {
        ok: true,
        target: "account",
        profile: { name: name, email: email },
        message: "Профиль создан и сохранён в os_profile. Вы вошли как " + name + " (" + email + ")."
    };
}

// #1–3 / #4 / #6: проверка входа по email
export function loginAccount(input) {
    let email = input.email.trim().toLowerCase();

    if (email === "") {
        return { ok: false, target: "login", message: "Введите email." };
    }

    if (input.profileLoadError) {
        return {
            ok: false,
            target: "login",
            message: "Сохранённый профиль (os_profile) повреждён. Вход недоступен, данные не перезаписаны."
        };
    }

    if (input.savedProfile === null) {
        return { ok: false, target: "login", message: "Профиль не найден. Сначала зарегистрируйтесь." };
    }

    if (email !== input.savedProfile.email) {
        return {
            ok: false,
            target: "login",
            message: "Профиль с email " + email + " не найден. Сохранённый профиль: " + input.savedProfile.email + "."
        };
    }

    return {
        ok: true,
        target: "account",
        profile: copyProfile(input.savedProfile),
        message: "Вы вошли как " + input.savedProfile.name + " (" + input.savedProfile.email + ")."
    };
}

// #4 / #5: декодирование полезной нагрузки Google-токена (JWT)
export function decodeGoogleCredential(credential) {
    try {
        let parts = credential.split(".");

        if (parts.length !== 3) {
            return null;
        }

        let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");

        while (base64.length % 4 !== 0) {
            base64 += "=";
        }

        let binary = atob(base64);
        let bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }

        return JSON.parse(new TextDecoder().decode(bytes));
    } catch (error) {
        return null;
    }
}

// #4 / #6: проверка ответа Google и подготовка профиля (без сохранения)
export function googleAccount(input) {
    if (input.response === null ||
        typeof input.response !== "object" ||
        typeof input.response.credential !== "string") {
        return {
            ok: false,
            target: "login",
            message: "Google не вернул данные аккаунта. Попробуйте ещё раз."
        };
    }

    let payload = decodeGoogleCredential(input.response.credential);

    if (!isValidGooglePayload(payload, input.clientId)) {
        return {
            ok: false,
            target: "login",
            message: "Не удалось проверить ответ Google. Вход отменён."
        };
    }

    let email = payload.email.trim().toLowerCase();
    let googleName = typeof payload.name === "string" ? payload.name.trim() : "";
    let name = googleName.length >= 2 ? googleName : email.split("@")[0];

    if (input.allowedEmail !== "" && email !== input.allowedEmail) {
        return {
            ok: false,
            target: "login",
            message: "Разрешён только один Google-аккаунт: " + input.allowedEmail + "."
        };
    }

    if (input.profileLoadError) {
        return {
            ok: false,
            target: "login",
            message: "Сохранённый профиль (os_profile) повреждён. Вход через Google недоступен, данные не перезаписаны."
        };
    }

    if (input.savedProfile !== null) {
        if (input.savedProfile.email !== email) {
            return {
                ok: false,
                target: "login",
                message: "В этом браузере сохранён один учебный профиль: " + input.savedProfile.email + ". Вход через Google с другим email отклонён."
            };
        }

        return {
            ok: true,
            target: "account",
            isNewProfile: false,
            profile: copyProfile(input.savedProfile),
            message: "Вы вошли через Google как " + input.savedProfile.name + " (" + input.savedProfile.email + ")."
        };
    }

    let found = { name: name, email: email };

    return {
        ok: true,
        target: "account",
        isNewProfile: true,
        profile: found,
        message: "Вы вошли через Google как " + found.name + " (" + found.email + ")."
    };
}
