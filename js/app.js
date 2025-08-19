document.addEventListener("DOMContentLoaded", function () {
  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const sidebar = document.getElementById("sidebar");

  mobileMenuBtn.addEventListener("click", function () {
    sidebar.classList.toggle("active");
  });

  // Tab switching
  const tabItems = document.querySelectorAll(".sidebar li");
  tabItems.forEach((item) => {
    item.addEventListener("click", function () {
      const tabId = this.getAttribute("data-tab");

      // Remove active class from all tabs
      tabItems.forEach((tab) => tab.classList.remove("active"));
      document
        .querySelectorAll(".tab-content")
        .forEach((content) => content.classList.remove("active"));

      // Add active class to selected tab
      this.classList.add("active");
      document.getElementById(tabId).classList.add("active");

      // Close mobile menu after selection
      sidebar.classList.remove("active");

      // Load data for the selected tab
      loadTabData(tabId);
    });
  });

  // Initialize with dashboard tab active
  document.querySelector('.sidebar li[data-tab="dashboard"]').click();

  // Room modal
  const roomModal = document.getElementById("roomModal");
  const addRoomBtn = document.getElementById("addRoomBtn");
  const closeRoomModal = roomModal.querySelector(".close-btn");
  const roomForm = document.getElementById("roomForm");

  addRoomBtn.addEventListener("click", function () {
    document.getElementById("roomModalTitle").textContent = "Thêm phòng mới";
    document.getElementById("roomId").value = "";
    roomForm.reset();
    roomModal.style.display = "flex";
  });

  closeRoomModal.addEventListener("click", function () {
    roomModal.style.display = "none";
  });

  roomForm.addEventListener("submit", function (e) {
    e.preventDefault();
    saveRoom();
  });

  // Tenant modal
  const tenantModal = document.getElementById("tenantModal");
  const addTenantBtn = document.getElementById("addTenantBtn");
  const closeTenantModal = tenantModal.querySelector(".close-btn");
  const tenantForm = document.getElementById("tenantForm");

  addTenantBtn.addEventListener("click", function () {
    document.getElementById("tenantModalTitle").textContent = "Thêm người thuê";
    document.getElementById("tenantId").value = "";
    tenantForm.reset();

    // Load available rooms for tenant
    loadAvailableRoomsForTenant();

    tenantModal.style.display = "flex";
  });

  closeTenantModal.addEventListener("click", function () {
    tenantModal.style.display = "none";
  });

  tenantForm.addEventListener("submit", function (e) {
    e.preventDefault();
    saveTenant();
  });

  // Bill modal
  const billModal = document.getElementById("billModal");
  const createBillBtn = document.getElementById("createBillBtn");
  const closeBillModal = billModal.querySelector(".close-btn");
  const billForm = document.getElementById("billForm");

  createBillBtn.addEventListener("click", function () {
    document.getElementById("billModalTitle").textContent = "Tạo hóa đơn";
    document.getElementById("billId").value = "";
    billForm.reset();

    // Load occupied rooms for bill
    loadOccupiedRoomsForBill(null);

    // Set default month to current month
    const now = new Date();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const year = now.getFullYear();
    document.getElementById("billMonthSelect").value = `${year}-${month}`;

    billModal.style.display = "flex";
  });

  closeBillModal.addEventListener("click", function () {
    billModal.style.display = "none";
  });

  billForm.addEventListener("submit", function (e) {
    e.preventDefault();
    saveBill();
  });

  // Calculate bill when indexes change
  document
    .getElementById("newElectricityIndex")
    .addEventListener("change", calculateBill);
  document
    .getElementById("newWaterIndex")
    .addEventListener("change", calculateBill);

  // Close modals when clicking outside
  window.addEventListener("click", function (e) {
    if (e.target === roomModal) roomModal.style.display = "none";
    if (e.target === tenantModal) tenantModal.style.display = "none";
    if (e.target === billModal) billModal.style.display = "none";
  });

  // Filter bills
  document
    .getElementById("filterBillsBtn")
    .addEventListener("click", function () {
      loadBills();
    });

  // Filter history
  document
    .getElementById("filterHistoryBtn")
    .addEventListener("click", function () {
      loadHistory();
    });

  // Save config
  document
    .getElementById("saveConfigBtn")
    .addEventListener("click", function () {
      saveConfig();
    });
});

function loadTabData(tabId) {
  switch (tabId) {
    case "dashboard":
      loadDashboard();
      break;
    case "rooms":
      loadRooms();
      break;
    case "tenants":
      loadTenants();
      break;
    case "bills":
      loadBills();
      break;
    case "config":
      loadConfig();
      break;
    case "history":
      loadHistory();
      break;
  }
}

function loadDashboard() {
  // Load stats
  loadRoomStats();

  // Load chart
  initRevenueChart();
}

async function loadRoomStats() {
  // In a real app, this would fetch data from Google Sheets
  // For demo purposes, we'll use mock data
  const mockData = await getDataRoomStats();
  // const mockData = {
  //   totalRooms: 15,
  //   availableRooms: 3,
  //   occupiedRooms: 10,
  //   maintenanceRooms: 2,
  //   monthlyRevenue: 25000000,
  // };

  document.getElementById("total-rooms").textContent = mockData.totalRooms;
  document.getElementById("available-rooms").textContent =
    mockData.availableRooms;
  document.getElementById("occupied-rooms").textContent =
    mockData.occupiedRooms;
  document.getElementById("monthly-revenue").textContent =
    mockData.monthlyRevenue.toLocaleString() + " đ";
}

async function loadRooms() {
  try {
    const roomsArray = await loadRoomsFromDB();

    const tbody = document.getElementById("roomsTableBody");
    tbody.innerHTML = "";

    roomsArray.forEach((room, index) => {
      const tr = document.createElement("tr");

      let statusClass = "";
      let statusText = "";

      switch (room.status) {
        case "available":
          statusClass = "status-available";
          statusText = "Trống";
          break;
        case "occupied":
          statusClass = "status-occupied";
          statusText = "Đã thuê";
          break;
        case "maintenance":
          statusClass = "status-maintenance";
          statusText = "Bảo trì";
          break;
      }

      tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${room.number}</td>
            <td>${room.area} m²</td>
            <td>${room.utilities}</td>
            <td>${room.price.toLocaleString()} đ</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-sm edit-room" data-id="${
                  room.id
                }"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-room" data-id="${
                  room.id
                }"><i class="fas fa-trash"></i></button>
            </td>
        `;

      tbody.appendChild(tr);
    });

    // Add event listeners to edit and delete buttons
    document.querySelectorAll(".edit-room").forEach((btn) => {
      btn.addEventListener("click", function () {
        const roomId = this.getAttribute("data-id");
        editRoom(roomId);
      });
    });

    document.querySelectorAll(".delete-room").forEach((btn) => {
      btn.addEventListener("click", function () {
        const roomId = this.getAttribute("data-id");
        deleteRoom(roomId);
      });
    });
  } catch (error) {
    console.error("Error loading rooms:", error);
    showAlert("Lỗi khi tải danh sách phòng", "error");
  }
}

async function loadTenants() {
  try {
    const tenants = await loadTenantsFromDB();

    const tbody = document.getElementById("tenantsTableBody");
    tbody.innerHTML = "";

    tenants.forEach((tenant, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${tenant.name}</td>
            <td>${tenant.phone}</td>
            <td>${tenant.room}</td>
            <td>${formatDate(tenant.moveInDate)}</td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-sm edit-tenant" data-id="${
                  tenant.id
                }"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-tenant" data-id="${
                  tenant.id
                }"><i class="fas fa-trash"></i></button>
            </td>
        `;

      tbody.appendChild(tr);
    });

    // Add event listeners to edit and delete buttons
    document.querySelectorAll(".edit-tenant").forEach((btn) => {
      btn.addEventListener("click", function () {
        const tenantId = this.getAttribute("data-id");
        editTenant(tenantId);
      });
    });

    document.querySelectorAll(".delete-tenant").forEach((btn) => {
      btn.addEventListener("click", function () {
        const tenantId = this.getAttribute("data-id");
        deleteTenant(tenantId);
      });
    });
  } catch (error) {
    console.error("Error loading tenants:", error);
    showAlert("Lỗi khi tải danh sách người thuê", "error");
  }
}

async function loadBills() {
  try {
    const bills = await loadBillsFromDB();

    const tbody = document.getElementById("billsTableBody");
    tbody.innerHTML = "";

    bills.forEach((bill, index) => {
      const tr = document.createElement("tr");

      let statusClass =
        bill.status === "paid" ? "status-paid" : "status-unpaid";
      let statusText =
        bill.status === "paid" ? "Đã thanh toán" : "Chưa thanh toán";

      tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${bill.room}</td>
            <td>${formatMonthYear(bill.month)}</td>
            <td>${bill.roomFee.toLocaleString()} đ</td>
            <td>${bill.electricityFee.toLocaleString()} đ</td>
            <td>${bill.waterFee.toLocaleString()} đ</td>
            <td>${bill.internetFee.toLocaleString()} đ</td>
            <td>${bill.total.toLocaleString()} đ</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-sm edit-bill" data-id="${
                  bill.id
                }"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-bill" data-id="${
                  bill.id
                }"><i class="fas fa-trash"></i></button>
                <button class="btn btn-success btn-sm print-bill" data-id="${
                  bill.id
                }"><i class="fas fa-print"></i></button>
            </td>
        `;

      tbody.appendChild(tr);
    });

    // Add event listeners to action buttons
    document.querySelectorAll(".edit-bill").forEach((btn) => {
      btn.addEventListener("click", function () {
        const billId = this.getAttribute("data-id");
        editBill(billId);
      });
    });

    document.querySelectorAll(".delete-bill").forEach((btn) => {
      btn.addEventListener("click", function () {
        const billId = this.getAttribute("data-id");
        deleteBill(billId);
      });
    });

    document.querySelectorAll(".print-bill").forEach((btn) => {
      btn.addEventListener("click", function () {
        const billId = this.getAttribute("data-id");
        printBill(billId);
      });
    });
  } catch (error) {
    console.error("Error loading bills:", error);
    showAlert("Lỗi khi tải danh sách hóa đơn", "error");
  }
}

function loadHistory() {
  const mockHistory = [
    {
      id: 1,
      room: "101",
      month: "2023-05",
      roomFee: 2500000,
      electricityFee: 400000,
      waterFee: 100000,
      internetFee: 150000,
      total: 3150000,
      paymentDate: "2023-05-30",
    },
    {
      id: 2,
      room: "101",
      month: "2023-04",
      roomFee: 2500000,
      electricityFee: 380000,
      waterFee: 90000,
      internetFee: 150000,
      total: 3120000,
      paymentDate: "2023-04-28",
    },
    {
      id: 3,
      room: "201",
      month: "2023-05",
      roomFee: 2800000,
      electricityFee: 450000,
      waterFee: 120000,
      internetFee: 150000,
      total: 3520000,
      paymentDate: "2023-05-29",
    },
  ];

  const tbody = document.getElementById("historyTableBody");
  tbody.innerHTML = "";

  mockHistory.forEach((item, index) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.room}</td>
            <td>${formatMonthYear(item.month)}</td>
            <td>${item.roomFee.toLocaleString()} đ</td>
            <td>${item.electricityFee.toLocaleString()} đ</td>
            <td>${item.waterFee.toLocaleString()} đ</td>
            <td>${item.internetFee.toLocaleString()} đ</td>
            <td>${item.total.toLocaleString()} đ</td>
            <td>${formatDate(item.paymentDate)}</td>
        `;

    tbody.appendChild(tr);
  });
}

async function loadConfig() {
  try {
    const config = await loadConfigFromDB();

    document.getElementById("electricityPrice").value =
      config.electricity_price || 4000;
    document.getElementById("freeElectricity").value =
      config.free_electricity || 0;
    document.getElementById("waterPrice").value = config.water_price || 25000;
    document.getElementById("freeWater").value = config.free_water || 0;
    document.getElementById("internetPrice").value =
      config.internet_price || 50000;
  } catch (error) {
    console.error("Error loading config:", error);
  }
}

async function loadAvailableRoomsForTenant() {
  const roomSelect = document.getElementById("tenantRoom");
  roomSelect.innerHTML = "";

  const roomsArray = await loadRoomsFromDB();

  roomsArray.forEach((room) => {
    const option = document.createElement("option");
    option.value = room.number;
    option.textContent = `${room.number} (${room.price.toLocaleString()} đ)`;
    roomSelect.appendChild(option);
  });
}

async function loadOccupiedRoomsForBill(roomNumber) {
  const roomSelect = document.getElementById("billRoomSelect");
  roomSelect.innerHTML = "";

  const rooms = await loadRoomsFromDB();

  rooms.forEach((room) => {
    if (room.status == "occupied" || roomNumber == room.number) {
      const option = document.createElement("option");
      option.value = room.number;
      option.textContent = room.number;
      roomSelect.appendChild(option);
    }
  });

  if (roomSelect.textContent == "") {
    showAlert("Chưa có phòng nào cho thuê!", "error");
  }
}

async function editRoom(roomId) {
  const roomsArray = await loadRoomsFromDB();

  const room = roomsArray.find((r) => r.id == roomId);

  if (room) {
    document.getElementById("roomModalTitle").textContent = "Chỉnh sửa phòng";
    document.getElementById("roomId").value = room.id;
    document.getElementById("roomNumber").value = room.number;
    document.getElementById("roomArea").value = room.area;
    document.getElementById("roomUtilities").value = room.utilities;
    document.getElementById("roomPrice").value = room.price;
    document.getElementById("roomStatus").value = room.status;

    document.getElementById("roomModal").style.display = "flex";
  }
}

async function editTenant(tenantId) {
  const tenants = await loadTenantsFromDB();
  const tenant = tenants.find((t) => t.id == tenantId);

  if (tenant) {
    document.getElementById("tenantModalTitle").textContent =
      "Chỉnh sửa người thuê";
    document.getElementById("tenantId").value = tenant.id;
    document.getElementById("tenantName").value = tenant.name;
    document.getElementById("tenantPhone").value = tenant.phone;
    document.getElementById("tenantIdNumber").value = tenant.idNumber;
    document.getElementById("tenantMoveInDate").value = tenant.moveInDate;
    document.getElementById("tenantNotes").value = tenant.notes;

    // Load rooms and set selected room
    loadAvailableRoomsForTenant();
    document.getElementById("tenantRoom").value = tenant.room;

    document.getElementById("tenantModal").style.display = "flex";
  }
}

async function editBill(billId) {
  const bills = await loadBillsFromDB();
  const bill = bills.find((b) => b.id == billId);

  if (bill) {
    document.getElementById("billModalTitle").textContent = "Chỉnh sửa hóa đơn";
    document.getElementById("billId").value = bill.id;

    // Load occupied rooms and set selected room
    loadOccupiedRoomsForBill(bill.room);
    document.getElementById("billRoomSelect").value = bill.room;

    document.getElementById("billMonthSelect").value = bill.month;
    document.getElementById("oldElectricityIndex").value = bill.oldElectricity;
    document.getElementById("newElectricityIndex").value = bill.newElectricity;
    document.getElementById("oldWaterIndex").value = bill.oldWater;
    document.getElementById("newWaterIndex").value = bill.newWater;
    document.getElementById("roomFee").value = bill.roomFee;
    document.getElementById("electricityFee").value = bill.electricityFee;
    document.getElementById("waterFee").value = bill.waterFee;
    document.getElementById("internetFee").value = bill.internetFee;
    document.getElementById("totalFee").value = bill.total;
    document.getElementById("billStatus").value = bill.status;

    document.getElementById("billModal").style.display = "flex";
  }
}

async function saveRoom() {
  const roomId = document.getElementById("roomId").value;
  const roomData = {
    number: document.getElementById("roomNumber").value,
    area: parseFloat(document.getElementById("roomArea").value),
    utilities: document.getElementById("roomUtilities").value,
    price: parseFloat(document.getElementById("roomPrice").value),
    status: document.getElementById("roomStatus").value,
    updatedAt: firebase.database.ServerValue.TIMESTAMP,
  };

  try {
    if (roomId) {
      // Cập nhật phòng đã tồn tại
      await database.ref(`rooms/${roomId}`).update(roomData);
      showAlert("Cập nhật phòng thành công!");
    } else {
      // Thêm phòng mới
      const newRoomRef = database.ref("rooms").push();
      await newRoomRef.set({
        ...roomData,
        createdAt: firebase.database.ServerValue.TIMESTAMP,
      });
      showAlert("Thêm phòng mới thành công!");
    }

    document.getElementById("roomModal").style.display = "none";
    loadRooms();
  } catch (error) {
    console.error("Error saving room:", error);
    showAlert("Lỗi khi lưu phòng: " + error.message, "error");
  } finally {
    updateRoomsStatus();
  }
}

async function saveTenant() {
  const tenantId = document.getElementById("tenantId").value;
  const tenantData = {
    name: document.getElementById("tenantName").value,
    phone: document.getElementById("tenantPhone").value,
    idNumber: document.getElementById("tenantIdNumber").value,
    room: document.getElementById("tenantRoom").value,
    moveInDate: document.getElementById("tenantMoveInDate").value,
    notes: document.getElementById("tenantNotes").value,
  };

  try {
    if (tenantId) {
      // Cập nhật người thuê đã tồn tại
      await database.ref(`tenants/${tenantId}`).update(tenantData);
      showAlert("Cập nhật người thuê thành công!");
    } else {
      // Thêm phòng mới
      const newTenantRef = database.ref("tenants").push();
      await newTenantRef.set({
        ...tenantData,
        createdAt: firebase.database.ServerValue.TIMESTAMP,
      });
      showAlert("Thêm người thuê mới thành công!");
    }

    document.getElementById("tenantModal").style.display = "none";
    loadTenants();
  } catch (error) {
    console.error("Error saving tenant:", error);
    showAlert("Lỗi khi lưu người thuê: " + error.message, "error");
  } finally {
    updateRoomsStatus();
  }
}

async function saveBill() {
  const billId = document.getElementById("billId").value;
  const billData = {
    room: document.getElementById("billRoomSelect").value,
    month: document.getElementById("billMonthSelect").value,
    oldElectricity: document.getElementById("oldElectricityIndex").value,
    newElectricity: document.getElementById("newElectricityIndex").value,
    oldWater: document.getElementById("oldWaterIndex").value,
    newWater: document.getElementById("newWaterIndex").value,
    roomFee: document.getElementById("roomFee").value,
    electricityFee: document.getElementById("electricityFee").value,
    waterFee: document.getElementById("waterFee").value,
    internetFee: document.getElementById("internetFee").value,
    total: document.getElementById("totalFee").value,
    status: document.getElementById("billStatus").value,
  };

  try {
    if (billId) {
      // Cập nhật hóa đơn đã tồn tại
      await database.ref(`bills/${billId}`).update(billData);
      showAlert("Cập nhật hóa đơn thành công!");
    } else {
      // Thêm hóa đơn mới
      const newBillRef = database.ref("bills").push();
      await newBillRef.set({
        ...billData,
        createdAt: firebase.database.ServerValue.TIMESTAMP,
      });
      showAlert("Tạo hóa đơn mới thành công!");
    }

    document.getElementById("billModal").style.display = "none";
    loadBills();
    loadDashboard(); // Refresh stats
  } catch (error) {
    console.error("Error saving bill:", error);
    showAlert("Lỗi khi tạo hóa đơn: " + error.message, "error");
  }
}

async function saveConfig() {
  const configData = {
    electricity_price: parseFloat(
      document.getElementById("electricityPrice").value
    ),
    free_electricity: parseInt(
      document.getElementById("freeElectricity").value
    ),
    water_price: parseFloat(document.getElementById("waterPrice").value),
    free_water: parseInt(document.getElementById("freeWater").value),
    internet_price: parseFloat(document.getElementById("internetPrice").value),
    updatedAt: firebase.database.ServerValue.TIMESTAMP,
  };

  try {
    await database.ref("config").update(configData);
    showAlert("Lưu cấu hình thành công!");
  } catch (error) {
    console.error("Error saving config:", error);
    showAlert("Lỗi khi lưu cấu hình", "error");
  }
}

async function deleteRoom(roomId) {
  if (confirm("Bạn có chắc chắn muốn xóa phòng này?")) {
    try {
      await database.ref(`rooms/${roomId}`).remove();
      showAlert("Đã xóa phòng thành công");
      loadRooms();
    } catch (error) {
      console.error("Error deleting room:", error);
      showAlert("Lỗi khi xóa phòng", "error");
    } finally {
      updateRoomsStatus();
    }
  }
}

async function deleteTenant(tenantId) {
  if (confirm("Bạn có chắc chắn muốn xóa người thuê này?")) {
    try {
      await database.ref(`tenants/${tenantId}`).remove();
      showAlert("Xóa người thuê thành công!");
      loadTenants();
    } catch (error) {
      console.error("Error deleting tenant:", error);
      showAlert("Lỗi khi xóa người thuê", "error");
    } finally {
      updateRoomsStatus();
    }
  }
}

async function deleteBill(billId) {
  if (confirm("Bạn có chắc chắn muốn xóa hóa đơn này?")) {
    try {
      await database.ref(`bills/${billId}`).remove();
      showAlert("Xóa hóa đơn thành công!");
      loadBills();
      loadDashboard(); // Refresh stats
    } catch (error) {
      console.error("Error deleting bill:", error);
      showAlert("Lỗi khi xóa hóa đơn", "error");
    }
  }
}

function printBill(billId) {
  // In a real app, this would generate a printable bill
  console.log("Printing bill with ID:", billId);
  alert("Chức năng in hóa đơn đang được phát triển!");
}

async function calculateBill() {
  // Get configuration values
  const electricityPrice =
    parseFloat(document.getElementById("electricityPrice").value) || 4000;
  const freeElectricity =
    parseFloat(document.getElementById("freeElectricity").value) || 0;
  const waterPrice =
    parseFloat(document.getElementById("waterPrice").value) || 25000;
  const freeWater = parseFloat(document.getElementById("freeWater").value) || 0;
  const internetPrice =
    parseFloat(document.getElementById("internetPrice").value) || 50000;

  // Get input values
  const oldElectricity =
    parseFloat(document.getElementById("oldElectricityIndex").value) || 0;
  const newElectricity =
    parseFloat(document.getElementById("newElectricityIndex").value) || 0;
  const oldWater =
    parseFloat(document.getElementById("oldWaterIndex").value) || 0;
  const newWater =
    parseFloat(document.getElementById("newWaterIndex").value) || 0;

  // Get selected room to know the room price
  const selectedRoom = document.getElementById("billRoomSelect").value;

  const room = await findRoomByNumber(selectedRoom);

  const roomPrice = room.price;

  // Calculate electricity fee
  const electricityUsage = Math.max(
    0,
    newElectricity - oldElectricity - freeElectricity
  );
  const electricityFee = electricityUsage * electricityPrice;

  // Calculate water fee
  const waterUsage = Math.max(0, newWater - oldWater - freeWater);
  const waterFee = waterUsage * waterPrice;

  const internetFee =
    (await countTenantsInRoomNumber(selectedRoom)) * internetPrice;

  // Set the calculated values
  document.getElementById("roomFee").value = roomPrice;
  document.getElementById("electricityFee").value = electricityFee;
  document.getElementById("waterFee").value = waterFee;
  document.getElementById("internetFee").value = internetFee;
  document.getElementById("totalFee").value =
    roomPrice + electricityFee + waterFee + internetFee;
}

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN");
}

function formatMonthYear(monthYearString) {
  if (!monthYearString) return "";
  const [year, month] = monthYearString.split("-");
  return `Tháng ${month}/${year}`;
}

async function loadRoomsFromDB() {
  const snapshot = await database.ref("rooms").once("value");
  const rooms = snapshot.val() || {};
  const roomsArray = Object.keys(rooms).map((key) => ({
    id: key,
    ...rooms[key],
  }));

  return roomsArray;
}

async function loadTenantsFromDB() {
  const snapshot = await database.ref("tenants").once("value");
  const tenants = snapshot.val() || {};
  const tenantsArray = Object.keys(tenants).map((key) => ({
    id: key,
    ...tenants[key],
  }));

  return tenantsArray;
}

async function loadConfigFromDB() {
  const snapshot = await database.ref("config").once("value");
  const config = snapshot.val() || {};

  return config;
}

async function loadBillsFromDB() {
  const snapshot = await database.ref("bills").once("value");
  const bills = snapshot.val() || {};
  const billsArray = Object.keys(bills).map((key) => ({
    id: key,
    ...bills[key],
  }));

  return billsArray;
}

async function findRoomByNumber(roomNumber) {
  const rooms = await loadRoomsFromDB();
  const room = rooms.find((r) => r.number == roomNumber);

  return room;
}

async function countTenantsInRoomNumber(roomNumber) {
  const tenants = await loadTenantsFromDB();
  const count = tenants.filter((t) => t.room === roomNumber);
  return count.length;
}

async function updateRoomsStatus() {
  const rooms = await loadRoomsFromDB();
  const tenants = await loadTenantsFromDB();

  const listRoomNumberOccupied = [];
  tenants.forEach((t) => {
    listRoomNumberOccupied.push(t.room);
  });

  rooms.forEach((r) => {
    if (r.status != "maintenance") {
      if (!listRoomNumberOccupied.includes(r.number) || tenants.length == 0) {
        r.status = "available";
      } else {
        r.status = "occupied";
      }
      database.ref(`rooms/${r.id}`).update(r);
    }
  });
}

async function getDataRoomStats() {
  const rooms = await loadRoomsFromDB();
  let roomAvailable = 0;
  let roomOccupied = 0;
  let roomMaintenance = 0;
  let total = 0;
  rooms.forEach((r) => {
    total++;
    if (r.status == "maintenance") roomMaintenance++;
    else if (r.status == "available") roomAvailable++;
    else if (r.status == "occupied") roomOccupied++;
  });
  console.log("roomMaintenance " + roomMaintenance);
  console.log("roomAvailable " + roomAvailable);
  console.log("roomOccupied " + roomOccupied);

  return mockData = {
    totalRooms: total || 0,
    availableRooms: roomAvailable || 0,
    occupiedRooms: roomOccupied || 0,
    maintenanceRooms: roomMaintenance || 0,
    monthlyRevenue: 25000000,
  };
}
