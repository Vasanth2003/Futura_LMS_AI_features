const router = require('express').Router();
const courseRoutes = require('../controllers/courses');
const assessmentRoutes = require('../controllers/assessment');
const auth = require("../middlewares/auth");

router.use(auth);
//courses
router.post('/course/generate-description',courseRoutes.generateDescription);

//assessment
router.post('/assessment/generate-questions', assessmentRoutes.generateQuestions);
router.post('/assessment/regenerate-question', assessmentRoutes.regenerateQuestion);



module.exports = router;

