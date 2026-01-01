// CRON JOB
// This cron job runs every hour to deactivate expired prices in the database.

const cron = require('node-cron');
const Price = require('../../models/price.model');

const deactiveExpiredPrice = () => {
    cron.schedule('0 * * * *', async () => {
        const now = new Date();
        console.log(`[CRON] Running price status update at ${now.toISOString()}`);
        try {
            const expiredPrices = await Price.find({
                end_date: { $lt: now },
                is_active: true
            });
            if (expiredPrices.length > 0) {
                await Price.updateMany(
                    { _id: { $in: expiredPrices.map(price => price._id) } },
                    { $set: { is_active: false } }
                );
                console.log(`[CRON] Updated ${expiredPrices.length} price(s) to inactive.`);
            } else {
                console.log('[CRON] No prices to update.');
            }
        } catch (error) {
            console.error('Error updating price statuses:', error);
        }
    }, { timezone: "Asia/Ho_Chi_Minh" });
};

module.exports = deactiveExpiredPrice;