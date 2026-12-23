// storage.js (ТЗ №7) — чтение/запись JSON и ошибки localStorage;
// без DOM и расчётов магазина.



import { READ_ERROR, READ_MISSING, READ_OK } from "./constants.js";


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


export function writeStoredJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error };
    }
}


export function removeStoredItem(key) {
    try {
        localStorage.removeItem(key);
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error };
    }
}


export function hasStoredKey(key) {
    try {
        return localStorage.getItem(key) !== null;
    } catch (error) {
        return true;
    }
}
