import express from "express";
import dotenv from "dotenv";
import Redis from "ioredis";

dotenv.config();

const app = express();
const redis = new Redis(process.env.REDIS_URL);

app.use(express.json());

const BANNER_KEY = "app:banner";

app.post("/banner", async (req, res) => {
  await redis.set(BANNER_KEY, req.body.message || "Welcome to chai aur redis!");
  return res.json({ success: true });
});

app.get("/banner", async (req, res) => {
  const message = await redis.get(BANNER_KEY);
  return res.json({ message });
});

app.delete("/banner", async (req, res) => {
  await redis.del(BANNER_KEY);
  return res.json({ success: true });
});

app.get("/banner/exists", async (req, res) => {
  const exists = await redis.exists(BANNER_KEY); // this 0 or 1 if exists 1 else 0
  return res.json({ exists: Boolean(exists) });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
