const mongoose = require('mongoose');

module.exports = async function connectMongo() {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/js-compiler-backend';
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
        serverSelectionTimeoutMS:8000
    });
    console.log("mongodb connected");
    
}