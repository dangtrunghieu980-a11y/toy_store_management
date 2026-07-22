fetch('http://localhost:3000/api/warehouse').then(r=>r.json()).then(data => {
  console.log("=== DỮ LIỆU TỪ BẢNG KHO HÀNG (WAREHOUSE RECEIPTS) ===");
  console.log(JSON.stringify(data, null, 2));
  console.log("\n");
  return fetch('http://localhost:3000/api/toys').then(r=>r.json());
}).then(toys => {
  console.log("=== DỮ LIỆU TỪ BẢNG ĐỒ CHƠI (TOYS) ===");
  console.log(JSON.stringify(toys, null, 2));
});
