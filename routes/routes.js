const router = require('express').Router();
const courseRoutes = require('../controllers/courses');
const auth = require("../middlewares/auth");

router.use(auth);
router.post('/course/generate-description',courseRoutes.generateDescription);


module.exports = router;

