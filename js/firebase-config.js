// Cấu hình Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAznRBGTZ65pl-Bwg8LH_RKhXAPi7Mn7NQ",
  authDomain: "my-house-e8330.firebaseapp.com",
  databaseURL:
    "https://my-house-e8330-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "my-house-e8330",
  storageBucket: "my-house-e8330.firebasestorage.app",
  messagingSenderId: "315517923795",
  appId: "1:315517923795:web:7881fcfdc267aba8baff26",
  measurementId: "G-2TDYLT7R7N",
};

// Khởi tạo Firebase
firebase.initializeApp(firebaseConfig);

// Tham chiếu đến Realtime Database
const database = firebase.database();

// Kiểm tra kết nối Firebase
database.ref(".info/connected").on("value", (snapshot) => {
  if (snapshot.val() === true) {
    document.getElementById("dbStatus").innerHTML =
      '<i class="fas fa-check-circle"></i> Đã kết nối database';
  } else {
    document.getElementById("dbStatus").innerHTML =
      '<i class="fas fa-exclamation-circle"></i> Mất kết nối database';
  }
});
