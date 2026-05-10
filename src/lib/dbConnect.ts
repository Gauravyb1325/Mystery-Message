import mongoose from 'mongoose';

type ConnectionObject = {
    isConnected?: number;
};

const connection: ConnectionObject = {};

async function dbConnect(): Promise<void> {
    // Is there is already connection is present
    if (connection.isConnected) {
        console.log('Already connected to database');
        return;
    }

    try {
        // Initialising the connection to database
        const db = await mongoose.connect(process.env.MONGODB_URI || '', {});

        connection.isConnected = db.connections[0].readyState;

        console.log('DB connected Successfully');
    } catch (error) {
        // Handling if connection will fail
        console.log('Database Connection Failed', error);

        process.exit(1);
    }
}

export default dbConnect;
