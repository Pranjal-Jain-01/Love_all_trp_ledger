const express = require('express'); 
const authroutes= require("./routes/auth.routes.js");
const transferRoutes = require("./routes/transfer.routes.js");
const organisationRoutes = require("./routes/organisation.routes");



const app = express();

app.use(express.json());
const cookieParser = require("cookie-parser");
const { viewEmployees } = require('./controllers/employee.controller.js');

app.use(cookieParser());


app.use("/api/v1/organisations",organisationRoutes);
app.use('/api/auth', authroutes);
app.use('/api/transfers', transferRoutes);
app.use('api/employee', viewEmployees)
 
module.exports=app;
