const axios = require('axios');
require('dotenv').config();

const API_BASE_URL = process.env.API_BASE_URL || 'https://points-app-backend.vercel.app';

const api = axios.create({
  baseURL: API_BASE_URL,
});

module.exports = api;