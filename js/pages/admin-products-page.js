// admin-products-page.js (ТЗ №9) — админ-панель товаров: таблица AdminProductRow,
// поиск товара по ID и форма добавления/изменения на FormField.
// Страница только показывает переданные данные и сообщает о действиях через callback.

import { createAdminProductRow } from "../components/admin-product-row.js";
import { createButton } from "../components/button.js";
import { createFormField } from "../components/form-field.js";
import { createNotification, updateNotification } from "../components/notification.js";


export function createAdminProductsPage(actions) {
    let root = document.createElement("div");
    root.id = "view-admin-products";
    root.className = "view";

    // Таблица товаров
    let tablePanel = document.createElement("section");
    tablePanel.className = "panel card";

    let tableHead = document.createElement("div");
    tableHead.className = "section-head";
    let tableTitle = document.createElement("h2");
    tableTitle.textContent = "Товары";
    tableHead.appendChild(tableTitle);
    let productsCount = document.createElement("p");
    productsCount.id = "products-count";
    tableHead.appendChild(productsCount);
    tablePanel.appendChild(tableHead);

    let productsMessage = createNotification({
        id: "products-message",
        text: "",
        tone: "error"
    });
    tablePanel.appendChild(productsMessage);

    let tableWrap = document.createElement("div");
    tableWrap.className = "table-wrap";
    let table = document.createElement("table");
    table.className = "admin-table";

    let thead = document.createElement("thead");
    let headRow = document.createElement("tr");
    let headNames = ["ID", "Название", "Категория", "Цена", "Состояние", "Действия"];

    for (let i = 0; i < headNames.length; i++) {
        let th = document.createElement("th");
        th.textContent = headNames[i];
        headRow.appendChild(th);
    }

    thead.appendChild(headRow);
    table.appendChild(thead);

    let productsTbody = document.createElement("tbody");
    productsTbody.id = "products-tbody";
    table.appendChild(productsTbody);
    tableWrap.appendChild(table);
    tablePanel.appendChild(tableWrap);
    root.appendChild(tablePanel);

    // Поиск существующего товара
    let lookupPanel = document.createElement("section");
    lookupPanel.className = "panel card";
    let lookupTitle = document.createElement("h2");
    lookupTitle.textContent = "Изменение существующего товара";
    lookupPanel.appendChild(lookupTitle);
    let lookupHint = document.createElement("p");
    lookupHint.className = "hint";
    lookupHint.textContent = "Можно нажать «Изменить» в строке таблицы или ввести ID товара вручную. ID нового товара назначается автоматически.";
    lookupPanel.appendChild(lookupHint);

    let productLookupForm = document.createElement("form");
    productLookupForm.id = "product-lookup-form";
    productLookupForm.className = "inline-form";
    productLookupForm.noValidate = true;
    let lookupField = createFormField({
        id: "product-lookup-id",
        label: "ID товара",
        type: "text",
        inputmode: "numeric",
        placeholder: "Например, 7"
    });
    productLookupForm.appendChild(lookupField);
    productLookupForm.appendChild(createButton({
        type: "submit",
        text: "Найти и изменить",
        variant: "secondary"
    }));
    lookupPanel.appendChild(productLookupForm);
    let productLookupId = lookupField.querySelector("#product-lookup-id");
    root.appendChild(lookupPanel);

    // Форма товара
    let formPanel = document.createElement("section");
    formPanel.className = "panel card";
    let productFormTitle = document.createElement("h2");
    productFormTitle.id = "product-form-title";
    productFormTitle.textContent = "Новый товар";
    formPanel.appendChild(productFormTitle);

    let productForm = document.createElement("form");
    productForm.id = "product-form";
    productForm.noValidate = true;

    let productEditId = document.createElement("input");
    productEditId.type = "hidden";
    productEditId.id = "product-edit-id";
    productEditId.value = "";
    productForm.appendChild(productEditId);

    let formFields = document.createElement("div");
    formFields.className = "fields";

    let nameField = createFormField({
        id: "product-name",
        label: "Название",
        type: "text",
        placeholder: "Мышь"
    });
    let categoryField = createFormField({
        id: "product-category",
        label: "Категория",
        type: "select",
        options: []
    });
    let priceField = createFormField({
        id: "product-price",
        label: "Цена, ₽",
        type: "text",
        inputmode: "numeric",
        placeholder: "1200"
    });
    formFields.appendChild(nameField);
    formFields.appendChild(categoryField);
    formFields.appendChild(priceField);
    productForm.appendChild(formFields);

    let productName = nameField.querySelector("#product-name");
    let productCategory = categoryField.querySelector("#product-category");
    let productPrice = priceField.querySelector("#product-price");

    let formButtons = document.createElement("div");
    formButtons.className = "buttons";
    let productSave = createButton({
        id: "product-save",
        type: "submit",
        text: "Добавить товар",
        variant: "primary"
    });
    let productCancel = createButton({
        id: "product-cancel",
        type: "button",
        text: "Отмена",
        variant: "secondary",
        hidden: true,
        onClick: function () {
            actions.cancelProductEdit();
        }
    });
    formButtons.appendChild(productSave);
    formButtons.appendChild(productCancel);
    productForm.appendChild(formButtons);

    let productMessage = createNotification({
        id: "product-message",
        text: "",
        tone: "error"
    });
    productForm.appendChild(productMessage);
    formPanel.appendChild(productForm);
    root.appendChild(formPanel);

    productLookupForm.addEventListener("submit", function (event) {
        actions.submitProductLookup(event);
    });

    productForm.addEventListener("submit", function (event) {
        actions.submitProduct(event);
    });

    function renderProductCategoryOptions(categories, preferredValue) {
        let select = productCategory;
        let current = preferredValue === undefined ? select.value : preferredValue;
        let options = [];

        for (let i = 0; i < categories.length; i++) {
            let option = document.createElement("option");
            option.value = categories[i];
            option.textContent = categories[i];
            options.push(option);
        }

        select.replaceChildren(...options);

        if (current !== "" && current !== undefined && categories.indexOf(current) !== -1) {
            select.value = current;
        } else if (categories.length > 0) {
            select.value = categories[0];
        }
    }

    function resetProductForm(categories) {
        productForm.reset();
        productLookupId.value = "";
        productEditId.value = "";
        productFormTitle.textContent = "Новый товар";
        productSave.textContent = "Добавить товар";
        productCancel.hidden = true;
        renderProductCategoryOptions(categories, "");
        updateNotification(productMessage, "", true);
    }

    function fillProductForm(product, categories) {
        productLookupId.value = product.id;
        productEditId.value = product.id;
        productName.value = product.name;
        renderProductCategoryOptions(categories, product.category);
        productPrice.value = product.price;
        productFormTitle.textContent = "Изменение товара ID " + product.id;
        productSave.textContent = "Сохранить изменения";
        productCancel.hidden = false;
        updateNotification(productMessage, "", true);
        productForm.scrollIntoView({ block: "start" });
    }

    function renderProductsTable(view) {
        productsTbody.replaceChildren();

        if (view.catalogLoadError) {
            productsCount.textContent = "";
            updateNotification(productsMessage,
                "Каталог (os_catalog) повреждён или недоступен. Изменения заблокированы, данные не перезаписаны.",
                true);
            return;
        }

        updateNotification(productsMessage, "", true);

        let list = view.products;
        let activeCount = 0;
        let archivedCount = 0;

        for (let i = 0; i < list.length; i++) {
            if (list[i].isArchived) {
                archivedCount++;
            } else {
                activeCount++;
            }
        }

        productsCount.textContent = "Всего: " + list.length +
            " • активных: " + activeCount + " • архивных: " + archivedCount;

        let rows = [];

        for (let i = 0; i < list.length; i++) {
            let product = list[i];
            rows.push(createAdminProductRow({
                id: product.id,
                name: product.name,
                category: product.category,
                price: product.price,
                isArchived: product.isArchived === true,
                onEdit: function (id) {
                    actions.startProductEdit(id);
                },
                onToggleArchive: function (id) {
                    actions.toggleProductArchive(id);
                },
                onDelete: function (id) {
                    actions.deleteProduct(id);
                }
            }));
        }

        productsTbody.replaceChildren(...rows);
    }

    return {
        element: root,
        productsCount: productsCount,
        productsMessage: productsMessage,
        productsTbody: productsTbody,
        productLookupForm: productLookupForm,
        productLookupId: productLookupId,
        productForm: productForm,
        productEditId: productEditId,
        productName: productName,
        productCategory: productCategory,
        productPrice: productPrice,
        productSave: productSave,
        productCancel: productCancel,
        productMessage: productMessage,
        productFormTitle: productFormTitle,
        renderProductCategoryOptions: renderProductCategoryOptions,
        resetProductForm: resetProductForm,
        fillProductForm: fillProductForm,
        renderProductsTable: renderProductsTable
    };
}
