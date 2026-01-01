
module.exports = (allowedSortFields = []) => {
    return (req, res, next) => {
        let { page, limit, order_by, order_direction } = req.query;

        // validate page
        page = parseInt(page, 10) || 1;
        if (isNaN(page) || page < 1) {
            page = 1;
        }
        // validate limit
        limit = parseInt(limit, 10);
        const DEFAULT_LIMIT = parseInt(process.env.MONGO_LIMIT_PER_PAGE_DEFAULT) || 20;
        const MAX_LIMIT = parseInt(process.env.MONGO_LIMIT_PER_PAGE_MAX) || 100;

        if (isNaN(limit) || limit < 1) limit = DEFAULT_LIMIT;
        if (limit > MAX_LIMIT) limit = MAX_LIMIT;

        // validate order_by
        if (!order_by || !allowedSortFields.includes(order_by)) {
            order_by = allowedSortFields.length > 0 ? allowedSortFields[0] : "created_at"; // mặc định
        }

        // validate order_direction
        if (!["asc", "desc"].includes(order_direction)) {
            order_direction = "desc"; // mặc định
        }

        // Gán lại vào req.query
        req.query.page = page;
        req.query.limit = limit;
        req.query.order_by = order_by;
        req.query.order_direction = order_direction;
        console.log(req.query);

        next();
    };
};
