// CRON JOB
// This cron job checks for prices that are soon to expire (end_date < 24 hours) and sends notifications.

const cron = require('node-cron');
const Price = require('../../models/price.model');

const notifySoonExpired = () => {
    cron.schedule('0 * * * *', async () => {
        const now = new Date();
        const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        console.log(`[CRON] Running soon-to-expire price notification at ${now.toISOString()}`);
        try {
            const soonExpiredPrices = await Price.find({
                end_date: { $gte: now, $lt: next24h },
                is_active: true
            });
            if (soonExpiredPrices.length > 0) {
                // Here you would implement the notification logic, e.g., sending emails or push notifications.

                console.log(`[CRON] Found ${soonExpiredPrices.length} price(s) expiring within 24 hours.`);
            }
        } catch (error) {
            console.error('Error fetching soon-to-expire prices:', error);
        }
    }, { timezone: "Asia/Ho_Chi_Minh" });
};

module.exports = notifySoonExpired;