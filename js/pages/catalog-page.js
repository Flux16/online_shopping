// catalog-page.js (ТЗ №9) — экран каталога: герой-блок, фильтры,
// сетка ProductCard, пустое состояние EmptyState и блок «Информация о товаре».
// Страница получает данные через методы отрисовки и сообщает о действиях через callback.

import { formatPrice } from "../format.js";
import { productEmoji } from "../presentation.js";
import { createButton } from "../components/button.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createNotification, updateNotification } from "../components/notification.js";
import { createProductCard } from "../components/product-card.js";


export function createCatalogPage(actions) {
    let root = document.createElement("div");
    root.id = "view-catalog";
    root.className = "view active";

    let hero = document.createElement("section");
    hero.className = "hero";
    let heroText = document.createElement("div");
    heroText.className = "hero-text";
    let heading = document.createElement("h1");
    heading.textContent = "Онлайн-шопинг с доставкой";
    heroText.appendChild(heading);
    let lead = document.createElement("p");
    lead.textContent = "Каталог, корзина, учебный банк Debit и Credit, история заказов и панель администратора в одном проекте.";
    heroText.appendChild(lead);
    hero.appendChild(heroText);

    let heroBadge = document.createElement("div");
    heroBadge.className = "hero-badge";
    let badgeStage = document.createElement("span");
    badgeStage.textContent = "ТЗ №1–9";
    heroBadge.appendChild(badgeStage);
    let badgeVersion = document.createElement("strong");
    badgeVersion.textContent = "Frontend v9.0";
    heroBadge.appendChild(badgeVersion);
    hero.appendChild(heroBadge);
    root.appendChild(hero);

    let filters = document.createElement("section");
    filters.className = "panel card filters-panel";
    let filtersTitle = document.createElement("h2");
    filtersTitle.textContent = "Фильтры";
    filters.appendChild(filtersTitle);

    let categoryButtons = document.createElement("div");
    categoryButtons.id = "category-buttons";
    categoryButtons.className = "chips";
    filters.appendChild(categoryButtons);

    let filterFields = document.createElement("div");
    filterFields.className = "fields";
    let searchField = createFormField({
        id: "search-input",
        label: "Поиск",
        type: "text",
        placeholder: "Например, наушники"
    });
    let minPriceField = createFormField({
        id: "min-price",
        label: "Цена от, ₽",
        type: "text",
        inputmode: "decimal",
        placeholder: "0"
    });
    let maxPriceField = createFormField({
        id: "max-price",
        label: "Цена до, ₽",
        type: "text",
        inputmode: "decimal",
        placeholder: "100000"
    });
    filterFields.appendChild(searchField);
    filterFields.appendChild(minPriceField);
    filterFields.appendChild(maxPriceField);
    filters.appendChild(filterFields);

    let searchInput = searchField.querySelector("#search-input");
    let minPriceInput = minPriceField.querySelector("#min-price");
    let maxPriceInput = maxPriceField.querySelector("#max-price");

    let filterButtons = document.createElement("div");
    filterButtons.className = "buttons";
    filterButtons.appendChild(createButton({
        id: "apply-filters",
        text: "Применить",
        variant: "primary",
        onClick: function () {
            actions.applyFilters();
        }
    }));
    filterButtons.appendChild(createButton({
        id: "reset-filters",
        text: "Сбросить фильтры",
        variant: "secondary",
        onClick: function () {
            actions.resetFilters();
        }
    }));

    let sortButtons = [
        createButton({
            text: "Сначала дешевле",
            className: "sort-btn",
            data: { sort: "asc" },
            onClick: function (event) {
                actions.sortBy("asc", event.currentTarget);
            }
        }),
        createButton({
            text: "Сначала дороже",
            className: "sort-btn",
            data: { sort: "desc" },
            onClick: function (event) {
                actions.sortBy("desc", event.currentTarget);
            }
        })
    ];
    filterButtons.appendChild(sortButtons[0]);
    filterButtons.appendChild(sortButtons[1]);
    filters.appendChild(filterButtons);

    let filterMessage = createNotification({
        id: "filter-message",
        text: "",
        tone: "error"
    });
    filters.appendChild(filterMessage);
    root.appendChild(filters);

    let catalogSection = document.createElement("section");
    catalogSection.className = "panel card";
    let catalogHead = document.createElement("div");
    catalogHead.className = "section-head";
    let catalogTitle = document.createElement("h2");
    catalogTitle.textContent = "Каталог товаров";
    catalogHead.appendChild(catalogTitle);
    let counter = document.createElement("p");
    counter.id = "counter";
    catalogHead.appendChild(counter);
    catalogSection.appendChild(catalogHead);
    let catalog = document.createElement("div");
    catalog.id = "catalog";
    catalog.className = "catalog";
    catalogSection.appendChild(catalog);
    root.appendChild(catalogSection);

    let detailsSection = document.createElement("section");
    detailsSection.className = "panel card";
    let detailsTitle = document.createElement("h2");
    detailsTitle.textContent = "Информация о товаре";
    detailsSection.appendChild(detailsTitle);

    let detailsFields = document.createElement("div");
    detailsFields.className = "fields";
    let detailsField = createFormField({
        id: "details-id",
        label: "ID товара",
        type: "number",
        min: 1,
        placeholder: "7"
    });
    let detailsInput = detailsField.querySelector("#details-id");
    detailsFields.appendChild(detailsField);
    detailsFields.appendChild(createButton({
        id: "show-details",
        text: "Подробнее",
        variant: "primary",
        onClick: function () {
            actions.showDetailsFromInput();
        }
    }));
    detailsSection.appendChild(detailsFields);

    let detailsMessage = createNotification({
        id: "details-message",
        text: "",
        tone: "error"
    });
    detailsSection.appendChild(detailsMessage);

    let details = document.createElement("div");
    details.id = "product-details";
    details.className = "details card";
    details.appendChild(createEmptyState({ text: "Товар не выбран" }));
    detailsSection.appendChild(details);

    let detailsButtons = document.createElement("div");
    detailsButtons.className = "buttons";
    detailsButtons.appendChild(createButton({
        id: "add-to-cart",
        text: "Добавить в корзину",
        variant: "primary",
        onClick: function () {
            actions.addToCartFromDetails();
        }
    }));
    detailsSection.appendChild(detailsButtons);
    root.appendChild(detailsSection);

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            actions.applyFilters();
        }
    });

    detailsInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            actions.showDetailsFromInput();
        }
    });

    function renderCategoryButtons(categories, selectedCategory) {
        let buttons = [];
        let allButton = createButton({
            text: "Все товары",
            className: "category-btn",
            data: { category: "all" },
            onClick: function () {
                actions.selectCategory("all");
            }
        });
        if (selectedCategory === "all") {
            allButton.classList.add("active");
        }
        buttons.push(allButton);

        for (let i = 0; i < categories.length; i++) {
            let category = categories[i];
            let button = createButton({
                text: category,
                className: "category-btn",
                data: { category: category },
                onClick: (function (name) {
                    return function () {
                        actions.selectCategory(name);
                    };
                })(category)
            });
            if (selectedCategory === category) {
                button.classList.add("active");
            }
            buttons.push(button);
        }

        categoryButtons.replaceChildren(...buttons);
    }

    function renderProducts(list, options) {
        if (options.catalogLoadError) {
            catalog.replaceChildren(createEmptyState({
                text: "Каталог недоступен: сохранённые данные повреждены."
            }));
            counter.textContent = "Всего товаров: 0";
            return;
        }

        if (list.length === 0) {
            catalog.replaceChildren(createEmptyState({ text: "Товары не найдены" }));
        } else {
            let cards = [];

            for (let i = 0; i < list.length; i++) {
                let product = list[i];
                cards.push(createProductCard({
                    productId: product.id,
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    available: product.isArchived !== true,
                    emoji: productEmoji(product),
                    soldUnits: options.getSoldUnits(product.id),
                    onAddToCart: function (productId) {
                        actions.addProductToCart(productId);
                    },
                    onOpenDetails: function (productId) {
                        actions.showDetails(productId);
                    }
                }));
            }

            catalog.replaceChildren(...cards);
        }

        counter.textContent = "Всего товаров: " + list.length;
    }

    function clearProductDetails() {
        detailsInput.value = "";
        details.className = "details card";
        details.replaceChildren(createEmptyState({ text: "Товар не выбран" }));
        updateNotification(detailsMessage, "", true);
    }

    function renderProductDetails(product) {
        detailsInput.value = product.id;
        details.className = "details card product-details";

        let thumb = document.createElement("div");
        thumb.className = "details-thumb";
        thumb.textContent = productEmoji(product);

        let info = document.createElement("div");
        info.className = "details-info";

        let title = document.createElement("h3");
        title.textContent = product.name;
        info.appendChild(title);

        let rows = [
            "ID: " + product.id,
            "Категория: " + product.category,
            "Цена: " + formatPrice(product.price),
            product.isArchived ? "Состояние: архив (снят с продажи)" : "Состояние: активен"
        ];

        for (let i = 0; i < rows.length; i++) {
            let row = document.createElement("p");
            row.className = "details-row";
            row.textContent = rows[i];
            info.appendChild(row);
        }

        details.replaceChildren(thumb, info);
        updateNotification(detailsMessage, "", true);
    }

    function markActiveSort(activeButton) {
        for (let i = 0; i < sortButtons.length; i++) {
            sortButtons[i].classList.remove("active");
        }

        if (activeButton !== null && activeButton !== undefined) {
            activeButton.classList.add("active");
        }
    }

    return {
        element: root,
        categoryButtons: categoryButtons,
        catalog: catalog,
        counter: counter,
        searchInput: searchInput,
        minPriceInput: minPriceInput,
        maxPriceInput: maxPriceInput,
        filterMessage: filterMessage,
        detailsInput: detailsInput,
        detailsMessage: detailsMessage,
        details: details,
        sortButtons: sortButtons,
        renderCategoryButtons: renderCategoryButtons,
        renderProducts: renderProducts,
        clearProductDetails: clearProductDetails,
        renderProductDetails: renderProductDetails,
        markActiveSort: markActiveSort
    };
}
