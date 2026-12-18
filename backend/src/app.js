const express = require('express');
const cors = require('cors');
const cookieParser = require("cookie-parser");
const authroutes = require("./routes/auth.routes.js");
const transferRoutes = require("./routes/transfer.routes.js");
const organisationRoutes = require("./routes/organisation.routes");
const grantApplicationRoutes = require("./routes/grantApplication.routes.js");
const activityRoutes = require("./routes/activity.routes.js");
const employeeRoutes = require("./routes/employee.routes.js");
const workerRoutes = require("./routes/worker.routes.js");

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/organisations", organisationRoutes);
app.use('/api/auth', authroutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/grant-applications', grantApplicationRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/workers', workerRoutes);
module.exports = app;
