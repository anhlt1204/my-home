let chart = null;

function initRevenueChart() {
  const ctx = document.getElementById("revenueChart").getContext("2d");

  if (chart) {
    chart.destroy();
  }

  // In a real app, this data would come from Google Sheets
  const mockData = {
    labels: ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6"],
    revenues: [18000000, 19500000, 21000000, 22500000, 24000000, 25000000],
    expenses: [5000000, 5500000, 6000000, 6500000, 7000000, 7500000],
  };

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: mockData.labels,
      datasets: [
        {
          label: "Doanh thu",
          data: mockData.revenues,
          borderColor: "#3498db",
          backgroundColor: "rgba(52, 152, 219, 0.1)",
          borderWidth: 2,
          tension: 0.1,
          fill: true,
        },
        {
          label: "Chi phí",
          data: mockData.expenses,
          borderColor: "#e74c3c",
          backgroundColor: "rgba(231, 76, 60, 0.1)",
          borderWidth: 2,
          tension: 0.1,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Biểu đồ doanh thu và chi phí (6 tháng gần nhất)",
          font: {
            size: 16,
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              return (
                context.dataset.label +
                ": " +
                context.raw.toLocaleString() +
                " đ"
              );
            },
          },
        },
        legend: {
          position: "top",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return value.toLocaleString() + " đ";
            },
          },
        },
      },
    },
  });
}
