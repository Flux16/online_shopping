// admin-analytics-page.js (ТЗ №9) — аналитика: 8 карточек MetricCard
// с готовыми значениями из analytics.js, рейтинг TopProductRow и EmptyState.
// Страница не читает суммы из DOM и ничего не пересчитывает.

import { formatAverage, formatPrice } from "../format.js";
import { createEmptyState } from "../components/empty-state.js";
import { createMetricCard } from "../components/metric-card.js";
import { createNotification, updateNotification } from "../components/notification.js";
import { createTopProductRow } from "../components/top-product-row.js";


export function createAdminAnalyticsPage() {
    let root = document.createElement("div");
    root.id = "view-admin-analytics";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "Аналитика";
    panel.appendChild(title);

    let hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Продажи считаются только по оплаченным заказам за всё время. Фильтры таблицы заказов на аналитику не влияют.";
    panel.appendChild(hint);

    let analyticsMessage = createNotification({
        id: "analytics-message",
        text: "",
        tone: "error"
    });
    panel.appendChild(analyticsMessage);

    let statsGrid = document.createElement("div");
    statsGrid.className = "stats-grid";

    let statCards = {
        active: createMetricCard({ label: "Активные товары", valueText: "0", id: "stat-active-products" }),
        archived: createMetricCard({ label: "Архивные товары", valueText: "0", id: "stat-archived-products" }),
        totalOrders: createMetricCard({ label: "Всего заказов", valueText: "0", id: "stat-total-orders" }),
        paidOrders: createMetricCard({ label: "Оплаченные заказы", valueText: "0", id: "stat-paid-orders", className: "stat-paid" }),
        unpaidOrders: createMetricCard({ label: "Неоплаченные заказы", valueText: "0", id: "stat-unpaid-orders" }),
        sales: createMetricCard({ label: "Сумма продаж", valueText: "0 ₽", id: "stat-sales", className: "stat-sales" }),
        average: createMetricCard({ label: "Средний чек", valueText: "0 ₽", id: "stat-average" }),
        units: createMetricCard({ label: "Продано единиц", valueText: "0", id: "stat-units" })
    };

    let statActiveProducts = statCards.active.querySelector("#stat-active-products");
    let statArchivedProducts = statCards.archived.querySelector("#stat-archived-products");
    let statTotalOrders = statCards.totalOrders.querySelector("#stat-total-orders");
    let statPaidOrders = statCards.paidOrders.querySelector("#stat-paid-orders");
    let statUnpaidOrders = statCards.unpaidOrders.querySelector("#stat-unpaid-orders");
    let statSales = statCards.sales.querySelector("#stat-sales");
    let statAverage = statCards.average.querySelector("#stat-average");
    let statUnits = statCards.units.querySelector("#stat-units");

    let order = ["active", "archived", "totalOrders", "paidOrders", "unpaidOrders", "sales", "average", "units"];

    for (let i = 0; i < order.length; i++) {
        statsGrid.appendChild(statCards[order[i]]);
    }

    panel.appendChild(statsGrid);

    let topTitle = document.createElement("h3");
    topTitle.textContent = "Популярные товары";
    panel.appendChild(topTitle);

    let topProductsEmpty = createEmptyState({
        id: "top-products-empty",
        className: "hint",
        text: "Продаж пока нет"
    });
    panel.appendChild(topProductsEmpty);

    let topProductsList = document.createElement("div");
    topProductsList.id = "top-products-list";
    topProductsList.className = "top-products";
    panel.appendChild(topProductsList);

    root.appendChild(panel);

    function setAllMetrics(text) {
        statActiveProducts.textContent = text;
        statArchivedProducts.textContent = text;
        statTotalOrders.textContent = text;
        statPaidOrders.textContent = text;
        statUnpaidOrders.textContent = text;
        statSales.textContent = text;
        statAverage.textContent = text;
        statUnits.textContent = text;
    }

    function renderAnalytics(view) {
        topProductsList.replaceChildren();

        if (view.errors.length > 0) {
            setAllMetrics("—");
            topProductsEmpty.hidden = false;
            topProductsEmpty.textContent = "Данные недоступны";
            updateNotification(analyticsMessage,
                "Расчёт аналитики недоступен: повреждены или не прочитаны " + view.errors.join(", ") + ". Вымышленные нули не выводятся.",
                true);
            return;
        }

        let data = view.data;
        statActiveProducts.textContent = data.active;
        statArchivedProducts.textContent = data.archived;
        statTotalOrders.textContent = data.totalOrders;
        statPaidOrders.textContent = data.paidOrders;
        statUnpaidOrders.textContent = data.unpaidOrders;
        statSales.textContent = formatPrice(data.sales);
        statAverage.textContent = formatAverage(data.average);
        statUnits.textContent = data.units;
        updateNotification(analyticsMessage, "", true);

        if (data.top.length === 0) {
            topProductsEmpty.hidden = false;
            topProductsEmpty.textContent = "Продаж пока нет";
            return;
        }

        topProductsEmpty.hidden = true;

        let rows = [];

        for (let i = 0; i < data.top.length; i++) {
            let item = data.top[i];
            rows.push(createTopProductRow({
                rank: i + 1,
                name: item.name,
                productId: item.productId,
                quantity: item.quantity
            }));
        }

        topProductsList.replaceChildren(...rows);
    }

    return {
        element: root,
        topProductsEmpty: topProductsEmpty,
        topProductsList: topProductsList,
        renderAnalytics: renderAnalytics
    };
}
