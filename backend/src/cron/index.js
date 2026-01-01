const deactiveExpiredPrice = require('./price/deactiveExpiredPrice');
const notifySoonExpired = require('./price/notifySoonExpired');

const initializeCronJobs = () => {
    deactiveExpiredPrice();
    notifySoonExpired();
};

module.exports = initializeCronJobs;