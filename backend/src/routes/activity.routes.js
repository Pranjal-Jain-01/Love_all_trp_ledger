const express = require("express");

const router = express.Router();

const {createActivity, recordActivity, submitActivityForReview, viewPendingActivities , reviewEvidence , reviewActivity} = require("../controllers/activity.controller");


router.post('/createActivity', createActivity);

router.post('/recordActivity', recordActivity);

router.post('/submitActivityForReview', submitActivityForReview);

router.post('/viewPendingActivities', viewPendingActivities);

router.post('/reviewEvidence', reviewEvidence);

router.post('/reviewActivity' , reviewActivity);


module.exports=router;
