import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const publisher = new Redis(process.env.REDIS_URL);

app.post("/send", async (req, res) => {
  const payload = {
    title: req.body.title,
    createdAt: new Date().toISOString(),
  };

  const recivers = await publisher.publish(
    "notifications",
    JSON.stringify(payload),
  );

  res.json({ message: `Notification sent to ${recivers} subscribers.` });
});

app.listen(3000, () => {
  console.log("API is running on http://localhost:3000");
});
