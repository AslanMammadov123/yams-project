import { getReport } from "../models/reportModel.js";

export async function showReports(req, res, next) {
    try {
        const data = await getReport();
        res.render("member2/reports", data);
    } catch (err) {
        next(err);
    }
}
