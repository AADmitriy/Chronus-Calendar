

export function addNotifiedField(req, res, next) {
    // if (req.body["type"] === "arrangement" || req.body["type"] === "reminder") {
        req.body["notified"] = false;
    // }
    next();
}