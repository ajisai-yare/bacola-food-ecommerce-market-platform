const mongoose = require('mongoose');
const initializeCronJobs = require('./src/cron');
require('dotenv').config({ path: '.env' });

const { server } = require('./app');

async function startServer() {
    try {
        const { PORT, MONGO_URI, NODE_ENV } = process.env;

        console.log(`Environment: ${NODE_ENV}`);

        // Connect to mongodb
        await mongoose.connect(MONGO_URI);
        console.log(`Connect to ${MONGO_URI} successfully!`);

        // Initialize cron jobs
        initializeCronJobs();

        // Chỉ listen bằng server (dành cho socket.io + express)
        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (err) {
        console.log('There is some internal error!');
        console.error(err);
        process.exit(1);
    }
}

startServer();
