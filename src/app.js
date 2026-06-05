require("dotenv").config();

const cors = require("cors");
const express = require("express");

const { connectDatabase } = require("./config/database");
const { seedUsers } = require("./data/seed");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const { attachCurrentUser } = require("./middlewares/auth.middleware");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json({ type: ["application/json", "text/plain"] }));
app.use(attachCurrentUser);

app.get("/", (req, res) => {
  res.json({
    message: "User Management API"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Không tìm thấy API."
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    message: "Có lỗi xảy ra trên server."
  });
});

connectDatabase().then(async () => {
  await seedUsers();

  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
});
