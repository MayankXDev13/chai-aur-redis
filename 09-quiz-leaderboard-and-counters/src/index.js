import express from "express";
import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL);

app.post("/posts/:id/view", async (req, res) => {
  const postId = req.params.id;

  const viewKey = `post:${postId}:views`;
  const views = await redis.incr(viewKey);

  res.json({
    postId,
    views,
  });
});

app.post("/leaderboard/score", async (req, res) => {
  const { userId, score } = req.body;

  const newScore = await redis.zincrby(
    "leaderboard",
    Number(score),
    userId
  );

  res.json({
    userId,
    score: Number(newScore),
  });
});

app.get("/leaderboard", async (req, res) => {
  const limit = Number(req.query.limit) || 100;

  const leaderboard = await redis.zrevrange(
    "leaderboard",
    0,
    limit - 1,
    "WITHSCORES"
  );

  res.json(leaderboard);
});

app.get("/leaderboard/:userId/rank", async (req, res) => {
  const { userId } = req.params;

  const rank = await redis.zrevrank("leaderboard", userId);

  if (rank === null) {
    return res.status(404).json({
      error: "User not found in leaderboard",
    });
  }

  res.json({
    userId,
    rank: rank + 1,
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});