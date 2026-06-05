# User Management

Project quản lý người dùng có phân quyền.

- Backend: NodeJS + ExpressJS
- Frontend: ReactJS
- Database: MongoDB, database name `usermanagement`

## Chức năng

- Xem danh sách người dùng
- Thêm người dùng
- Sửa người dùng
- Xóa người dùng
- Phân quyền theo role
- Khóa/mở tài khoản bằng trạng thái `active`

## Phân quyền

| Role | Quyền |
| --- | --- |
| Admin | Xem, thêm, sửa, xóa, gán role |
| Manager | Xem, thêm, sửa |
| User | Chỉ xem |

Khai báo role và permission:

```text
src/constants/roles.js
```

Middleware kiểm tra quyền:

```text
src/middlewares/permission.middleware.js
```

## Cấu trúc chính

```text
src/
  app.js
  config/
    database.js
  constants/
    roles.js
  controllers/
    user.controller.js
  data/
    seed.js
    user.store.js
  middlewares/
    auth.middleware.js
    permission.middleware.js
  models/
    user.model.js
  routes/
    user.routes.js
  services/
    permission.service.js

client/
  src/
    api/
      users.js
    App.jsx
    main.jsx
    styles.css
```

## Luồng xử lý

```text
ReactJS
  -> gọi API /api/users
  -> Express app.js
  -> auth.middleware.js
  -> user.routes.js
  -> permission.middleware.js
  -> user.controller.js
  -> user.store.js
  -> MongoDB usermanagement
  -> trả JSON về ReactJS
```

## Cấu hình môi trường

File `.env` ở thư mục root:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/usermanagement
CLIENT_URL=http://localhost:5173
```

Database được lưu vào MongoDB với tên:

```text
usermanagement
```

Khi backend chạy lần đầu, project tự tạo 3 user mẫu:

```text
admin@example.com
manager@example.com
user@example.com
```

## Chạy MongoDB

Mở MongoDB Compass và kết nối:

```text
mongodb://127.0.0.1:27017
```

Database `usermanagement` sẽ xuất hiện sau khi backend chạy thành công.

## Cài dependencies

Cài backend:

```bash
npm install
```

Cài frontend:

```bash
cd client
npm install
```

## Chạy project

Terminal 1, chạy backend:

```bash
npm start
```

Backend chạy tại:

```text
http://localhost:3000
```

Terminal 2, chạy frontend:

```bash
npm run client
```

Frontend chạy tại:

```text
http://localhost:5173
```

## API chính

```text
GET    /api/users
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id
```

Query `?as=<userId>` dùng để giả lập tài khoản đang thao tác.

Ví dụ:

```text
GET /api/users?as=<adminId>
```

## Lưu ý

- Project đang giả lập đăng nhập bằng `?as=<userId>`.
- Nếu làm production, cần thêm đăng nhập thật bằng session hoặc JWT.
- Password chưa được thêm vì chức năng hiện tại tập trung vào quản lý user và phân quyền.
