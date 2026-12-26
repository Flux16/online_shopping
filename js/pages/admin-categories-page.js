// admin-categories-page.js (ТЗ №9) — управление категориями: форма добавления
// на FormField и список CategoryRow. Страница данные не изменяет и не хранит.

import { createButton } from "../components/button.js";
import { createCategoryRow } from "../components/category-row.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createNotification, updateNotification } from "../components/notification.js";


export function createAdminCategoriesPage(actions) {
    let root = document.createElement("div");
    root.id = "view-admin-categories";
    root.className = "view";

    let panel = document.createElement("section");
    panel.className = "panel card";

    let title = document.createElement("h2");
    title.textContent = "Категории";
    panel.appendChild(title);

    let hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Переименование обновляет категорию у всех товаров, включая архивные. Удалить можно только пустую категорию.";
    panel.appendChild(hint);

    let categoriesMessage = createNotification({
        id: "categories-message",
        text: "",
        tone: "error"
    });
    panel.appendChild(categoriesMessage);

    let categoryForm = document.createElement("form");
    categoryForm.id = "category-form";
    categoryForm.className = "inline-form";
    categoryForm.noValidate = true;

    let categoryField = createFormField({
        id: "new-category-name",
        label: "Новая категория",
        type: "text",
        placeholder: "Аксессуары"
    });
    categoryForm.appendChild(categoryField);
    categoryForm.appendChild(createButton({
        type: "submit",
        text: "Добавить категорию",
        variant: "primary"
    }));
    panel.appendChild(categoryForm);

    let newCategoryName = categoryField.querySelector("#new-category-name");

    let categoriesList = document.createElement("div");
    categoriesList.id = "categories-list";
    categoriesList.className = "categories-list";
    panel.appendChild(categoriesList);

    root.appendChild(panel);

    categoryForm.addEventListener("submit", function (event) {
        actions.submitCategory(event);
    });

    function renderCategories(view) {
        categoriesList.replaceChildren();

        if (view.catalogLoadError) {
            updateNotification(categoriesMessage,
                "Каталог (os_catalog) повреждён. Управление категориями недоступно.",
                true);
            return;
        }

        updateNotification(categoriesMessage, "", true);

        if (view.categories.length === 0) {
            categoriesList.replaceChildren(createEmptyState({
                className: "hint",
                text: "Категорий пока нет"
            }));
            return;
        }

        let rows = [];

        for (let i = 0; i < view.categories.length; i++) {
            rows.push(createCategoryRow({
                name: view.categories[i],
                count: view.counts[i],
                onRename: function (oldName, rawValue) {
                    actions.renameCategory(oldName, rawValue);
                },
                onDelete: function (name) {
                    actions.deleteCategory(name);
                }
            }));
        }

        categoriesList.replaceChildren(...rows);
    }

    return {
        element: root,
        categoriesMessage: categoriesMessage,
        categoryForm: categoryForm,
        newCategoryName: newCategoryName,
        categoriesList: categoriesList,
        renderCategories: renderCategories
    };
}
