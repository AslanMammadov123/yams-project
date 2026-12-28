import { randomBytes } from "node:crypto";
import { unlink } from "node:fs/promises";

export function formToken(req, res, next) {
    if (!req.session.member2Token) req.session.member2Token = randomBytes(32).toString("hex");
    res.locals.csrf = req.session.member2Token;
    next();
}

export async function verifyToken(req, res, next) {
    if (typeof req.body?._csrf !== "string" || req.body._csrf !== req.session.member2Token) {
        if (req.file) await unlink(req.file.path).catch(() => {});
        return res.status(403).send("Invalid form token. Refresh the page.");
    }
    next();
}
