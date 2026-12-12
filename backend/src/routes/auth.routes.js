const express=require("express");
const { createUser,loginUser, loginngo, loginNgo, logoutUser, logoutNgo } = require("../controllers/auth.controler");
const router = express.Router();


router.post('/register',createUser);

router.post('/loginuser',loginUser);

router.post('/loginNgo', loginNgo);

router.post('/logoutUser' , logoutUser);

router.post('/logoutNgo', logoutNgo);

module.exports=router;

