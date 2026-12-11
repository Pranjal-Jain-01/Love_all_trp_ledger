
import express from "express";
import transferRoutes from "./src/routes/transfers.js";

const app = express();

app.use(express.json());

app.use("/api/transfers", transferRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
