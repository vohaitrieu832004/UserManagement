const express = require("express");
const path = require("path");

const userRoutes = require("./routes/user.routes");
const { attachCurrentUser } = require("./middlewares/auth.middleware");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(attachCurrentUser);

app.get("/", (req, res) => {
  res.redirect(`/users?as=${req.currentUser.id}`);
});

app.use("/users", userRoutes);

app.use((req, res) => {
  res.status(404).render("error", {
    title: "Not found",
    message: "Không tìm thấy trang.",
    currentUser: req.currentUser
  });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
