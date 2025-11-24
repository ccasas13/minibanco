const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    txId: {
        type: String,
        required: true,
        unique: true
    },
    type: {
        type: String,
        enum: ['consignacion', 'retiro'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

const accountSchema = new mongoose.Schema({
    accountId: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: String,
        required: true,
        ref: 'User'
    },
    type: {
        type: String,
        enum: ['Ahorro', 'Corriente', 'CDT'],
        required: true
    },
    balance: {
        type: Number,
        default: 0
    },
    transactions: [transactionSchema]
}, {
    timestamps: true
});

module.exports = mongoose.model('Account', accountSchema);