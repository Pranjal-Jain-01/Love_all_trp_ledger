const express = require("express");
const { createUser,loginUser, loginNgo, logoutUser, logoutNgo, createActivity ,updateNgoProfile ,viewEmployees } = require("../controllers/auth.controller");
const router = express.Router();


router.post('/register',createUser);

router.post('/loginuser',loginUser);

router.post('/loginNgo', loginNgo);

router.post('/logoutUser' , logoutUser);

router.post('/logoutNgo', logoutNgo);

module.exports=router;

