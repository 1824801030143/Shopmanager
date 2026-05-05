# 🛍️ Cheri Shop Manager — Web App

**React.js + Node.js/Express + MongoDB**

## Cài đặt nhanh

### Yêu cầu
- Node.js 18+
- MongoDB (local hoặc MongoDB Atlas)

---

### 1. Backend

```bash
cd backend
npm install
npm run dev
# ✅ Server: http://localhost:5000
```

> File `.env` đã có sẵn với cấu hình mặc định.
> Nếu dùng MongoDB Atlas, sửa `MONGODB_URI` trong file `.env`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# ✅ App: http://localhost:3000
```

### 3. Đăng nhập

| Tài khoản | Mật khẩu       |
|-----------|----------------|
| `admin`   | `cherishop2024` |

---

## MongoDB Atlas (cloud miễn phí)

1. Đăng ký tại https://www.mongodb.com/atlas
2. Tạo cluster **M0 Free**
3. Lấy connection string
4. Sửa `backend/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/cherishop
```

---

## Fix lỗi EADDRINUSE (port 5000 bị chiếm)

```bash
# Kill process đang dùng port 5000
kill -9 $(lsof -ti :5000)

# Chạy lại
npm run dev
```

---

## Cấu trúc project

```
cherishop-web/
├── backend/
│   ├── config/db.js          MongoDB connection
│   ├── middleware/auth.js     JWT auth
│   ├── models/index.js        Mongoose schemas
│   ├── routes/               API routes
│   ├── .env                  Cấu hình môi trường
│   └── server.js             Express server
└── frontend/
    └── src/
        ├── components/        UI + Layout components
        ├── context/           Auth context
        ├── pages/             6 trang chính
        ├── services/api.js    Axios API client
        └── utils/helpers.js   Utility functions
```
