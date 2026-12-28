import "dotenv/config";
import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";

export const uploadDir = path.resolve(process.env.CV_UPLOAD_DIR || "./private_uploads/cvs");
const deadlineValue = process.env.CV_DEADLINE || "";
const parsedDeadline = Date.parse(deadlineValue);
export const cvDeadline = Number.isFinite(parsedDeadline) && /(Z|[+-]\d\d:\d\d)$/.test(deadlineValue)
    ? parsedDeadline : null;
mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, randomUUID() + ".pdf");
    }
});

export const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 2, parts: 3 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf" && path.extname(file.originalname).toLowerCase() === ".pdf") {
            cb(null, true);
        } else {
            const error = new Error("Only PDF files are allowed.");
            error.status = 400;
            cb(error);
        }
    }
});
