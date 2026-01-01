// Xử lý các field query string, nếu là "" thì đổi thành undefined
module.exports = function normalizeQuery(queryObj) {
    const normalized = {};
    for (const key in queryObj) {
        if (Object.hasOwn(queryObj, key)) {
            const value = queryObj[key];
            normalized[key] = (value === "") ? undefined : value;
        }
    }
    return normalized;
};
