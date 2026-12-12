const express = require('express'); 
const transferRoutes = require("./routes/transfers.js");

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




module.exports = app;
