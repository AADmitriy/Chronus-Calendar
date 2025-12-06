

export function addNotifiedField(req, res, next) {

        req.body["notified"] = false;
    next();
}