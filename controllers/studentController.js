import bcrypt from "bcrypt";
import { validationResult } from "express-validator";
import { readFile, unlink } from "node:fs/promises";
import path from "node:path";
import * as Student from "../models/member2StudentModel.js";
import { getSectorIds, hasPdfHeader, LANGUAGES } from "../middleware/member2Rules.js";
import { uploadDir, cvDeadline } from "../middleware/member2Upload.js";

function text(value) {
    return typeof value === "string" ? value : "";
}

export async function showRegister(req, res, next) {
    try {
        const departments = await Student.getDepartments();
        res.render("member2/register", { departments, form: {}, errors: [], loginPath: "/login" });
    } catch (err) {
        next(err);
    }
}

export async function register(req, res, next) {
    try {
        const departments = await Student.getDepartments();
        const errors = validationResult(req).array().map(error => error.msg);

        const form = {
            studentNo: text(req.body.studentNo),
            firstName: text(req.body.firstName),
            lastName: text(req.body.lastName),
            email: text(req.body.email).toLowerCase(),
            departmentId: text(req.body.departmentId)
        };

        if (!departments.some(d => String(d.id) === form.departmentId)) {
            errors.push("Select an existing department.");
        }
        if (errors.length > 0) {
            return res.status(400).render("member2/register", { departments, form, errors, loginPath: "/login" });
        }

        try {
            const passwordHash = await bcrypt.hash(req.body.password, 10);
            await Student.registerStudent(form, passwordHash);
            res.redirect("/login");
        } catch (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).render("member2/register", {
                    departments, form, errors: ["Email or student ID already registered."], loginPath: "/login"
                });
            }
            throw err;
        }
    } catch (err) {
        next(err);
    }
}

async function renderProfile(req, res, form = null, errors = [], message = "", status = 200) {
    const student = await Student.getStudent(req.session.user.id);
    if (!student) return res.status(404).send("Student not found.");
    const sectors = await Student.getSectors();

    if (!form) {
        form = { cgpa: student.cgpa ?? "", language: student.interview_language || "", sectorIds: student.sectorIds };
    }

    res.status(status).render("member2/profile", {
        student, sectors, form, errors, message,
        languages: LANGUAGES,
        canUpload: Number.isFinite(cvDeadline) && Date.now() < cvDeadline,
        deadlineText: Number.isFinite(cvDeadline) ? new Date(cvDeadline).toISOString() : null
    });
}

export async function showProfile(req, res, next) {
    try {
        let message = "";
        if (req.query.saved === "1") message = "Profile saved.";
        if (req.query.cv === "1") message = "CV uploaded.";
        await renderProfile(req, res, null, [], message);
    } catch (err) {
        next(err);
    }
}

export async function saveProfile(req, res, next) {
    try {
        const errors = validationResult(req).array().map(error => error.msg);
        const form = {
            cgpa: text(req.body.cgpa),
            language: text(req.body.language),
            sectorIds: getSectorIds(req.body.sectorIds).filter(id => typeof id === "string")
        };
        const sectors = await Student.getSectors();

        for (const id of form.sectorIds) {
            if (!sectors.some(sector => String(sector.id) === id)) {
                errors.push("One or more selected sectors do not exist.");
                break;
            }
        }
        if (errors.length > 0) return await renderProfile(req, res, form, errors, "", 400);

        const updated = await Student.updateProfile(
            req.session.user.id, Number(form.cgpa), form.language, form.sectorIds
        );
        if (!updated) return res.status(404).send("Student not found.");
        res.redirect("/student/profile?saved=1");
    } catch (err) {
        next(err);
    }
}

export async function checkDeadline(req, res, next) {
    try {
        if (!Number.isFinite(cvDeadline) || Date.now() >= cvDeadline) {
            return await renderProfile(req, res, null, ["CV uploads are closed or the application deadline is not configured."], "", 400);
        }
        next();
    } catch (err) {
        next(err);
    }
}

export async function saveCV(req, res, next) {
    try {
        if (!req.file) {
            return await renderProfile(req, res, null, ["Select a PDF file."], "", 400);
        }
        const file = await readFile(req.file.path);
        if (!hasPdfHeader(file)) {
            await unlink(req.file.path);
            return await renderProfile(req, res, null, ["Invalid PDF file."], "", 400);
        }

        const oldFilename = await Student.replaceCV(req.session.user.id, req.file.filename, cvDeadline);

        if (oldFilename && /^[a-f0-9-]{36}\.pdf$/i.test(oldFilename)) {
            await unlink(path.join(uploadDir, oldFilename)).catch(err => {
                if (err.code !== "ENOENT") console.error("Old CV cleanup:", err.code);
            });
        }

        res.redirect("/student/profile?cv=1");
    } catch (err) {
        if (req.file) await unlink(req.file.path).catch(() => {});
        if (err.status === 400) {
            try {
                return await renderProfile(req, res, null, [err.message], "", 400);
            } catch (renderError) {
                return next(renderError);
            }
        }
        next(err);
    }
}

export async function uploadError(err, req, res, next) {
    try {
        if (err.code === "LIMIT_FILE_SIZE") {
            return await renderProfile(req, res, null, ["Maximum PDF size is 5 MB."], "", 413);
        }
        if (err.status === 400 || err.name === "MulterError") {
            return await renderProfile(req, res, null, [err.status === 400 ? err.message : "Invalid file upload."], "", 400);
        }
        next(err);
    } catch (error) {
        next(error);
    }
}

export async function showMatches(req, res, next) {
    try {
        const matches = await Student.getMatches(req.session.user.id);
        res.render("member2/matches", { matches });
    } catch (err) {
        next(err);
    }
}
