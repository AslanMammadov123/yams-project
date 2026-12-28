import { body } from "express-validator";
import { isBilkentEmail, getSectorIds, validSectorSelection, LANGUAGES } from "./member2Rules.js";

export const registrationRules = [
    body("studentNo").isString().bail().matches(/^\d{8}$/)
        .withMessage("Student ID must contain 8 digits."),
    body("firstName").isString().bail().trim().isLength({ min: 1, max: 60 })
        .withMessage("Enter a valid first name."),
    body("lastName").isString().bail().trim().isLength({ min: 1, max: 60 })
        .withMessage("Enter a valid surname."),
    body("email").isString().bail().trim().isEmail().bail()
        .custom(isBilkentEmail).withMessage("Use a valid Bilkent email."),
    body("departmentId").isString().bail().isInt({ min: 1, max: 2147483647 })
        .withMessage("Select a department."),
    body("password").isString().bail().isLength({ min: 8 }).bail()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
        .withMessage("Password must be at least 8 characters and at most 72 UTF-8 bytes.")
];

export const profileRules = [
    body("cgpa").isString().bail().isFloat({ min: 0, max: 4 }).bail()
        .matches(/^\d(?:\.\d{1,2})?$/)
        .withMessage("CGPA must be between 0 and 4, with at most two decimal places."),
    body("language").isString().bail().isIn(LANGUAGES)
        .withMessage("Select an interview language."),
    body("sectorIds").custom(value => validSectorSelection(getSectorIds(value)))
        .withMessage("Select at most five different valid sectors.")
];
