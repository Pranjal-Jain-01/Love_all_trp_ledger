const express = require('express');
const cors = require('cors');
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes.js");
const transferRoutes = require("./routes/transfer.routes.js");
const organisationRoutes = require("./routes/organisation.routes");
const grantApplicationRoutes = require("./routes/grantApplication.routes.js");
const activityRoutes = require("./routes/activity.routes.js");
const employeeRoutes = require("./routes/employee.routes.js");
const workerRoutes = require("./routes/worker.routes.js");
const programmeRoutes = require("./routes/programme.routes.js");
const assignmentRoutes = require("./routes/assignment.routes.js");
const attestationRoutes = require("./routes/attestation.routes.js");
const complianceRoutes = require("./routes/compliance.routes.js");
const disbursementRoutes = require("./routes/disbursement.routes.js");
const documentRoutes = require("./routes/document.routes.js");
const contributionRoutes = require("./routes/contribution.routes.js");
const ledgerRoutes = require("./routes/ledger.routes.js");
const publicRoutes = require("./routes/public.routes.js");
const prototypeLedgerRoutes = require("./routes/prototype-ledger.routes.js");

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/organisations", organisationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/grant-applications', grantApplicationRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/programmes', programmeRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/attestations', attestationRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/disbursements', disbursementRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/contributions', contributionRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/prototype-ledger', prototypeLedgerRoutes);
app.use('/api/public', publicRoutes);

// 404 for unmatched API routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found` });
});

// Global error handler: never let a thrown/Prisma error crash or hang the request
app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;