const bcrypt = require("bcryptjs");

const hashPassword = (plain) => bcrypt.hash(plain, 12);
const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);
const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

module.exports = { hashPassword, comparePassword, generateOtp };
