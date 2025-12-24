//HEADER-DATE
const todayDate1 = document.getElementById("todayDate");
const today = new Date();
const formattDate = today.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
});

todayDate1.textContent = formattDate;

const menuItem = document.querySelectorAll(".menu-item");
const pageTitle1 = document.getElementById("pageTitle");
const viewAllGD1 = document.getElementById("viewAllGD");

const pages = {
    dashboard: document.getElementById("dashboard-page"),
    history: document.getElementById("history-page"),
    chart: document.getElementById("chart-page"),
};

const titles = {
    dashboard: "Trang chủ",
    history: "Lịch sử giao dịch",
    chart: "Thống kê chi tiết",
};

//LOGIC ĐIỀU HƯỚNG
function switchPage(pageKey) {
    //Ẩn hết section
    Object.values(pages).forEach(page => {
        page.hidden = true;
    });

    pages[pageKey].hidden = false;

    //update active sidebar
    menuItem.forEach(item => {
        item.classList.toggle(
            "active", item.dataset.page === pageKey
        );
    });

    //đổi tên trang
    pageTitle1.textContent = titles[pageKey];
}
//Nút xem tất cả ở màn trang chủ gọi hàm switchPage
viewAllGD1.addEventListener("click", () => {
    switchPage("history");
});
//sidebar gọi hàm switchPage
menuItem.forEach(item => {
    item.addEventListener("click", () => {
        const pageClick = item.dataset.page;
        switchPage(pageClick);
    });
});

//LOGIC RENDER DANH MỤC VÀ MODAL
const categories = {
    income: ["Lương/Thưởng", "Kinh doanh/Bán hàng", "Được tặng/Cho", "Khác"],
    expense: ["Ăn uống", "Di chuyển", "Nhà cửa", "Mua sắm", "Giải trí", "Sức khỏe", "Khác"]
};

const categorySelect = document.getElementById("categorySelect");
const typeButtons = document.querySelectorAll(".type-btn");
let currentType = "income";

//CHỌN DANH MỤC TRONG MODAL
function renderCategories(type) {
  //xóa lựa chọn cũ
    categorySelect.innerHTML = "";
    //duyệt income hoặc expense
    categories[type].forEach(cat => {
      //tạo thẻ option mới
        const option = document.createElement("option");
        //gán gtri vào để lưu data
        option.value = cat;
        //hiển thị
        option.textContent = cat;
        //chèn thẻ option vừa tạo vào thẻ select
        categorySelect.appendChild(option);
    });
}

//2 NÚT THU VÀ CHI TRONG MODAL
typeButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        typeButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentType = btn.dataset.type;
        renderCategories(currentType);
    });
});

const overlay = document.getElementById("addModalOverlay");
const modal = document.getElementById("addModal");

//MỞ MODAL
function openAddModal() {
    overlay.hidden = false;
    modal.hidden = false;
}
//ĐÓNG MODAL
function closeAddModal() {
    overlay.hidden = true;
    modal.hidden = true;
    document.getElementById("amountInput").value = "";
    document.getElementById("noteInput").value = "";
}

overlay.addEventListener("click", closeAddModal);
document.getElementById("cancelAddModal").addEventListener("click", closeAddModal);
document.getElementById("closeAddModal").addEventListener("click", closeAddModal);
document.querySelector(".add-btn").addEventListener("click", openAddModal);


renderCategories("income");

//NÚT LƯU GIAO DỊCH
document.getElementById("saveTransaction").addEventListener("click", () => {
    const amount = document.getElementById("amountInput").value;
    const category = categorySelect.value;
    const date = document.getElementById("dateInput").value;
    const note = document.getElementById("noteInput").value;

    if (!amount || amount <= 0) {
        alert("Số tiền không hợp lệ");
        return;
    }

    addTransaction(currentType, amount, category, date || new Date().toISOString().slice(0, 10), note);
    closeAddModal();
});

//LƯU DỮ LIỆU Ở LOCALSTORAGE
function addTransaction(type, amount, category, date, note) {
    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    const newTransaction = {
        id: Date.now(),
        type,
        amount: Number(amount),
        category,
        date,
        note
    };

    transactions.push(newTransaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));

    //update giao diện không cần load lại trang
    renderGDGD();
    renderHistoryTransactions();
    updateSummary();
}

// HIỂN THỊ LÊN GDGD
function renderGDGD() {
    const list = document.getElementById("gdgdList");
    if (!list) return; 

    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    list.innerHTML = "";

    if (transactions.length === 0) {
        list.innerHTML = `<p class="empty-text">Chưa có giao dịch nào.</p>`;
        return;
    }

    transactions.slice(-5).reverse().forEach(t => {
        const item = document.createElement("div");
        item.className = "gd-item";
        item.innerHTML = `
            <div class="gd-left">
                <span class="gd-dot ${t.type}"></span>
                <div class="gd-info">
                    <div class="gd-title">${t.category}</div>
                    <div class="gd-date">${new Date(t.date).toLocaleDateString("vi-VN")}</div>
                </div>
            </div>
            <div class="gd-amount ${t.type}">
                ${t.type === "expense" ? "-" : "+"}${t.amount.toLocaleString()} đ
            </div>`;
        list.appendChild(item);
    });
}



//TÍNH TIỀN
function updateSummary() {
    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === "income") income += t.amount;
        else expense += t.amount;
    });

    const balance = income - expense;

    // tổng thu
    const incomeValueEl = document.querySelector(".summary-card.income .value");
    incomeValueEl.textContent = income.toLocaleString() + " ₫";
    incomeValueEl.style.color = "#16a34a";

    // tổng chi
    const expenseValueEl = document.querySelector(".summary-card.expense .value");
    expenseValueEl.textContent = expense.toLocaleString() + " ₫";
    expenseValueEl.style.color = "#dc2626";
    
    // số dư
    const balanceValueEl = document.querySelector(".summary-card.balance .value");
    balanceValueEl.textContent = balance.toLocaleString() + " ₫";

    if (balance >= 0) {
        balanceValueEl.style.color = "#2563EB";
    } else {
        balanceValueEl.style.color = "#dc2626";
    }
}

// HIỂN THỊ LÊN LSGD
function renderHistoryTransactions() {
    const container = document.getElementById("historyListContainer");
    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    container.innerHTML = "";

    if (transactions.length === 0) {
        container.innerHTML = `<p class="empty-text-2">Chưa có giao dịch nào.</p>`;
        return;
    }

    //tạo bản sao -> đảo ngược -> hiện cái mới nhất
    transactions.slice().reverse().forEach(t => {
        const item = document.createElement("div");
        item.className = "history-item";
        item.innerHTML = `
            <div class="item-left">
                <div class="item-info">
                    <div class="item-title-row">
                        <span class="item-category">${t.category}</span>
                        ${t.note ? `<span class="item-separator">—</span><span class="item-note">${t.note}</span>` : ""}
                    </div>
                    <span class="item-date">${new Date(t.date).toLocaleDateString("vi-VN")}</span>
                </div>
            </div>
            <div class="item-right">
                <span class="item-amount ${t.type}">${t.type === "expense" ? "-" : "+"}${t.amount.toLocaleString()} ₫</span>
                <div class="item-actions">
                    <button class="btn-edit">Sửa</button>
                    <button class="btn-delete" onclick="deleteTransaction(${t.id})">Xóa</button>
                </div>
            </div>`;
        container.appendChild(item);
    });
}

//Load dữ liệu khi mở web
renderGDGD();
renderHistoryTransactions();
updateSummary();
