const express = require("express");

const router = express.Router();

const {viewEmployees} = require("../controllers/employee.controller");


router.post('/viewEmployees' , viewEmployees);

module.exports = router;