const express = require('express'); 
const authroutes= require("./routes/auth.routes.js");
const transferRoutes = require("./routes/transfer.routes.js");

const app = express();

app.use(express.json());

app.use('/api/auth', authroutes);
app.use('/api/transfers', transferRoutes);
 
module.exports=app;
