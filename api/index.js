// Vercel serves every /api/* request through this one function (see vercel.json).
import { createApp } from '../server/app.js';

export default createApp();
