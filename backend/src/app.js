
import express from "express";
import transferRoutes from "./routes/transfers.js";

const app = express();

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "LoveAll backend server is running!"
  });
});

// Transfer routes
app.use("/api/transfers", transferRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`LoveAll server running on port ${PORT}`);
});
