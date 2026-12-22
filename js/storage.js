// #7 / #6: слой localStorage.
// Только непосредственные вызовы localStorage и преобразования JSON.
// Различает отсутствующий ключ (missing), недоступность хранилища и ошибку JSON (error + reason).
// Не импортирует store, ui и модули магазина; не содержит сообщений интерфейса.

import { READ_ERROR, READ_MISSING, READ_OK } from "./constants.js";

// #6: чтение ключа со статусом ok / missing / error
export function readStoredValue(key) {
    let raw;

    try {
        raw = localStorage.getItem(key);
    } catch (error) {
        return { status: READ_ERROR, reason: "unavailable", value: null };
    }

    if (raw === null) {
        return { status: READ_MISSING, reason: "missing", value: null };
    }

    try {
        return { status: READ_OK, reason: "ok", value: JSON.parse(raw) };
    } catch (error) {
        return { status: READ_ERROR, reason: "invalid-json", value: null };
    }
}

// #1–3 / #6: безопасная запись JSON в localStorage
export function writeStoredJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error };
    }
}

// #6: удаление устаревшего ключа
export function removeStoredItem(key) {
    try {
        localStorage.removeItem(key);
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error };
    }
}

// #6: проверка наличия ключа без разбора JSON (при сбое считаем, что ключ есть)
export function hasStoredKey(key) {
    try {
        return localStorage.getItem(key) !== null;
    } catch (error) {
        return true;
    }
}
