// constants.js (ТЗ №7) — названия ключей, статусы, учебные 10%, лимит
// и исходные данные для первого запуска.


export const STORAGE_PROFILE = "os_profile";
export const STORAGE_CART = "os_cart";
export const STORAGE_ORDERS = "os_orders";
export const STORAGE_BANK = "os_bank";
export const STORAGE_CATALOG = "os_catalog";
export const STORAGE_ORDER_ADMIN = "os_order_admin";
export const LEGACY_KEYS = ["os_profiles", "os_carts", "os_banks"];


export const READ_OK = "ok";
export const READ_MISSING = "missing";
export const READ_ERROR = "error";


export const DEBIT_START = 10000;
export const CREDIT_LIMIT = 30000;
export const CREDIT_RATE = 0.10;


export const PAYMENT_METHOD_DEBIT = "Debit";
export const PAYMENT_METHOD_CREDIT = "Credit";
export const PAYMENT_METHODS = [PAYMENT_METHOD_DEBIT, PAYMENT_METHOD_CREDIT];

export const TX_TOP_UP = "TOP_UP";
export const TX_CREDIT_TO_DEBIT = "CREDIT_TO_DEBIT";
export const TX_DEBIT_TO_CREDIT = "DEBIT_TO_CREDIT";
export const TX_PAYMENT_DEBIT = "PAYMENT_DEBIT";
export const TX_PAYMENT_CREDIT = "PAYMENT_CREDIT";
export const TRANSACTION_TYPES = [
    TX_TOP_UP,
    TX_CREDIT_TO_DEBIT,
    TX_DEBIT_TO_CREDIT,
    TX_PAYMENT_DEBIT,
    TX_PAYMENT_CREDIT
];
export const PAYMENT_TRANSACTION_TYPES = [TX_PAYMENT_DEBIT, TX_PAYMENT_CREDIT];


export const FULFILLMENT_NEW = "NEW";
export const FULFILLMENT_PROCESSING = "PROCESSING";
export const FULFILLMENT_SHIPPED = "SHIPPED";
export const FULFILLMENT_COMPLETED = "COMPLETED";
export const FULFILLMENT_STATUSES = [
    FULFILLMENT_NEW,
    FULFILLMENT_PROCESSING,
    FULFILLMENT_SHIPPED,
    FULFILLMENT_COMPLETED
];
export const FULFILLMENT_NEXT = {
    NEW: ["PROCESSING"],
    PROCESSING: ["SHIPPED"],
    SHIPPED: ["COMPLETED"],
    COMPLETED: []
};


export const ORDER_STATUS_CREATED = "DEMO_CREATED";
export const ORDER_STATUS_PAID = "DEMO_PAID";


export const GOOGLE_ISSUERS = ["accounts.google.com", "https://accounts.google.com"];


export const INITIAL_NEXT_PRODUCT_ID = 10;
