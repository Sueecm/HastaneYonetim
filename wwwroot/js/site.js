(() => {
    const navLinks = [...document.querySelectorAll(".nav-link[data-view]")];
    const views = [...document.querySelectorAll(".page-view")];
    const crumb = document.getElementById("activeCrumb");
    const toast = document.getElementById("toast");
    let toastTimer;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
    }

    function setView(name, title) {
        views.forEach((view) => view.classList.toggle("is-active", view.id === `${name}-view`));
        navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.view === name));
        if (crumb) crumb.textContent = title || navLinks.find((link) => link.dataset.view === name)?.dataset.title || "Genel Bakış";
        document.getElementById("sidebar")?.classList.remove("is-open");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            setView(link.dataset.view, link.dataset.title);
        });
    });

    document.querySelectorAll("[data-view-link]").forEach((button) => {
        button.addEventListener("click", () => {
            const name = button.dataset.viewLink;
            setView(name);
        });
    });

    document.querySelectorAll("[data-toast]").forEach((button) => {
        button.addEventListener("click", () => showToast(button.dataset.toast));
    });

    document.querySelectorAll("[data-open]").forEach((button) => {
        button.addEventListener("click", () => document.getElementById(button.dataset.open)?.showModal());
    });

    document.querySelectorAll("[data-close-dialog]").forEach((button) => {
        button.addEventListener("click", () => button.closest("dialog")?.close());
    });

    document.querySelectorAll("dialog").forEach((dialog) => {
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
    });

    document.getElementById("sidebarToggle")?.addEventListener("click", () => {
        document.getElementById("sidebar")?.classList.toggle("is-open");
    });

    function filterRows(inputId, tableId) {
        const input = document.getElementById(inputId);
        const table = document.getElementById(tableId);
        if (!input || !table) return;
        input.addEventListener("input", () => {
            const query = input.value.trim().toLocaleLowerCase("tr");
            table.querySelectorAll("tbody tr").forEach((row) => {
                row.hidden = !row.textContent.toLocaleLowerCase("tr").includes(query);
            });
        });
    }

    filterRows("materialSearch", "materialsTable");
    filterRows("deviceSearch", "devicesTable");
    filterRows("requestSearch", "requestsTable");

    document.querySelectorAll("[data-material-filter]").forEach((button) => {
        button.addEventListener("click", () => {
            document.querySelectorAll("[data-material-filter]").forEach((item) => item.classList.remove("is-selected"));
            button.classList.add("is-selected");
            const filter = button.dataset.materialFilter;
            document.querySelectorAll("#materialRows tr").forEach((row) => {
                row.hidden = filter !== "all" && row.dataset.materialState !== filter;
            });
        });
    });

    document.querySelectorAll("[data-device-filter]").forEach((button) => {
        button.addEventListener("click", () => {
            document.querySelectorAll("[data-device-filter]").forEach((item) => item.classList.remove("is-selected"));
            button.classList.add("is-selected");
            const filter = button.dataset.deviceFilter;
            document.querySelectorAll("#deviceRows tr").forEach((row) => {
                const state = row.dataset.deviceState;
                const visible = filter === "all" || (filter === "use" && state === "use") || (filter === "service" && state === "service") || (filter === "available" && state === "available");
                row.hidden = !visible;
            });
        });
    });

    document.querySelectorAll("[data-request-filter]").forEach((button) => {
        button.addEventListener("click", () => {
            document.querySelectorAll("[data-request-filter]").forEach((item) => item.classList.remove("is-selected"));
            button.classList.add("is-selected");
            const filter = button.dataset.requestFilter;
            document.querySelectorAll("#requestRows tr").forEach((row) => {
                row.hidden = filter !== "all" && row.dataset.requestState !== filter;
            });
        });
    });

    function makeCell(row, text, className) {
        const cell = row.insertCell();
        cell.textContent = text;
        if (className) cell.className = className;
        return cell;
    }

    document.getElementById("requestForm")?.addEventListener("submit", (event) => {
        event.preventDefault();
        const department = document.getElementById("requestDepartment").value;
        const material = document.getElementById("requestMaterial").value;
        const quantity = document.getElementById("requestQuantity").value;
        const unit = document.getElementById("requestUnit").value;
        const rows = document.getElementById("requestRows");
        const row = rows.insertRow(0);
        row.dataset.requestState = "pending";
        const id = `#TL-${1045 + rows.rows.length}`;
        makeCell(row, id, "mono");
        makeCell(row, department);
        makeCell(row, material);
        makeCell(row, `${quantity} ${unit}`);
        makeCell(row, "15.12.2026 · şimdi");
        makeCell(row, "Ayşe Y.");
        const statusCell = row.insertCell();
        statusCell.innerHTML = '<span class="status status--pending">Onay bekliyor</span>';
        const actionCell = row.insertCell();
        actionCell.innerHTML = '<button class="small-action" type="button" data-complete-request>Onayla</button>';
        const pending = document.getElementById("pendingCount");
        if (pending) pending.textContent = String(Number(pending.textContent) + 1);
        document.getElementById("requestDialog")?.close();
        event.currentTarget.reset();
        showToast("Talep oluşturuldu. Demo kaydı olarak eklendi.");
        setView("requests");
    });

    function approveRequest(row) {
        const state = row.dataset.requestState;
        if (state === "pending") {
            row.dataset.requestState = "approved";
            row.querySelector(".status").className = "status status--approved";
            row.querySelector(".status").textContent = "Onaylandı";
            row.querySelector("[data-complete-request]").textContent = "Teslim et";
            row.querySelector("[data-complete-request]").className = "small-action small-action--quiet";
            const pending = document.getElementById("pendingCount");
            if (pending) pending.textContent = String(Math.max(0, Number(pending.textContent) - 1));
            showToast("Talep onaylandı. Demo durumu güncellendi.");
        } else if (state === "approved") {
            row.dataset.requestState = "delivered";
            row.querySelector(".status").className = "status status--delivered";
            row.querySelector(".status").textContent = "Teslim edildi";
            row.querySelector("[data-complete-request]").replaceWith(document.createTextNode("Tamamlandı"));
            showToast("Talep teslim edildi. Demo durumu güncellendi.");
        }
    }

    document.getElementById("requestRows")?.addEventListener("click", (event) => {
        const button = event.target.closest("[data-complete-request]");
        if (button) approveRequest(button.closest("tr"));
    });

    document.getElementById("materialForm")?.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("newMaterialName").value.trim();
        const category = document.getElementById("newMaterialCategory").value;
        const stock = document.getElementById("newMaterialStock").value;
        const unit = document.getElementById("newMaterialUnit").value;
        const minimum = document.getElementById("newMaterialMinimum").value;
        const tbody = document.getElementById("materialRows");
        const row = tbody.insertRow(0);
        const low = Number(stock) < Number(minimum);
        row.dataset.materialState = low ? "critical" : "normal";
        const item = row.insertCell();
        const itemWrap = document.createElement("div");
        itemWrap.className = "item-cell";
        const icon = document.createElement("span");
        icon.className = "product-icon product-icon--mint";
        icon.textContent = "＋";
        const copy = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = name;
        const small = document.createElement("small");
        small.textContent = "YENİ KAYIT · Demo";
        copy.append(strong, small);
        itemWrap.append(icon, copy);
        item.append(itemWrap);
        makeCell(row, category);
        const stockCell = row.insertCell();
        const stockStrong = document.createElement("strong");
        stockStrong.textContent = stock;
        if (low) stockStrong.className = "text-red";
        stockCell.append(stockStrong, document.createTextNode(` ${unit}`));
        makeCell(row, `${minimum} ${unit}`);
        makeCell(row, "—");
        makeCell(row, "Merkez Depo · Yeni");
        const statusCell = row.insertCell();
        statusCell.innerHTML = low ? '<span class="status status--critical">Kritik stok</span>' : '<span class="status status--good">Yeterli</span>';
        makeCell(row, "···", "row-menu");
        const count = document.getElementById("materialCount");
        if (count) count.textContent = String(Number(count.textContent) + 1);
        document.getElementById("materialDialog")?.close();
        event.currentTarget.reset();
        showToast("Malzeme listeye eklendi. Demo kaydıdır.");
        setView("materials");
    });
})();
