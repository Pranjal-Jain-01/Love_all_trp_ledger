const express=require("express");
const { createUser,loginUser } = require("../controllers/auth.controler");
const router = express.Router();


router.post('/register',createUser);

router.post('/loginuser',loginUser);

module.exports=router;

