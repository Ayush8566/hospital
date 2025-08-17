export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 4000,
  MONGO_URI:
    "mongodb+srv://kumarayush59567:4cA8R2mFLtrl1l4V@hospitalmanagement.zaqed9v.mongodb.net/hospital1",
  JWT_SECRET: process.env.JWT_SECRET || "supersecret_change_me",
  JWT_EXPIRES_IN: "7d",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
};
