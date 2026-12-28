import express from "express";
import * as Student from "../controllers/studentController.js";
import { registrationRules, profileRules } from "../middleware/member2Validation.js";
import { requireRole } from "../middleware/auth.js";
import { formToken, verifyToken } from "../middleware/member2Csrf.js";
import { upload } from "../middleware/member2Upload.js";

const router = express.Router();

router.use(formToken);

router.get("/register", Student.showRegister);
router.post("/register", verifyToken, registrationRules, Student.register);

router.get("/profile", requireRole("student"), Student.showProfile);
router.post("/profile", requireRole("student"), verifyToken, profileRules, Student.saveProfile);

router.post("/cv",
    requireRole("student"),
    Student.checkDeadline,
    upload.single("cv"),
    verifyToken,
    Student.saveCV,
    Student.uploadError
);

router.get("/matches", requireRole("student"), Student.showMatches);


export default router;
