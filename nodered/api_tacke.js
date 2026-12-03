// Function node: xử lý dữ liệu cho GET /api/tacke
// Tham số: ?min=100  (lọc money >= min)  &sort=desc|asc  (mặc định desc)  &q=tu_khoa (tìm theo tên)
const q = msg.req.query || {};
const nguon = [
    { name: "Cốp",   money: 123 },
    { name: "David", money: 456 },
    { name: "Linh",  money: 789 },
    { name: "Minh",  money: 250 },
    { name: "Hà",    money: 90 },
    { name: "Nam",   money: 640 },
    { name: "Thảo",  money: 310 }
];

const min = q.min === undefined || q.min === "" ? 0 : Number(q.min);
if (Number.isNaN(min)) {
    msg.statusCode = 400;
    msg.payload = { ok: 0, msg: "Tham số min phải là số", dssv: [] };
    return msg;
}
const sort = (q.sort === "asc") ? "asc" : "desc";
const tuKhoa = (q.q || "").toString().trim().toLowerCase();

// 1) Lọc
let ds = nguon.filter(sv => sv.money >= min &&
    (tuKhoa === "" || sv.name.toLowerCase().includes(tuKhoa)));

// 2) Sắp xếp
ds.sort((a, b) => sort === "asc" ? a.money - b.money : b.money - a.money);

// 3) Xếp hạng + phân loại theo số tiền
ds = ds.map((sv, i) => ({
    name: sv.name,
    money: sv.money,
    hang: i + 1,
    loai: sv.money >= 500 ? "Giàu" : (sv.money >= 200 ? "Khá" : "Thường")
}));

// 4) Thống kê
const tong = ds.reduce((s, sv) => s + sv.money, 0);

msg.statusCode = 200;
msg.headers = { "Content-Type": "application/json; charset=utf-8" };
msg.payload = {
    ok: 1,
    msg: "thành công",
    tong: tong,
    trungbinh: ds.length ? Math.round(tong / ds.length) : 0,
    dssv: ds
};
return msg;
