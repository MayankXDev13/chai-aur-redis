import express from "express";
import Redis from "ioredis";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL);

app.post("/posts/:id/views", async (req, res) => {
  const postId = req.params.id;
  const viewKey = `post:${postId}:views`;
  const views = await redis.get(viewKey);
  res.json({
    postId,
    views: Number(views || 0),
  });
});

app.post("/leaderboard/score", async (req, res) => {
  const { userId, score } = req.body;

  const newScore = await redis.zIncrBy("leaderboard", Number(score), userId);

  return res.json({
    userId,
    score: newScore,
  });
});

app.get("/leaderboard", async (req, res) => {
  const limit = Number(req.query.limit) || 100;
  const leaderboard = await redis.zRange("leaderboard", 0, limit - 1, {
    REV: true,
    WITHSCORES: true,
  });

  res.json(leaderboard);
});

app.get("/leaderboard/:userId/rank", async (req, res) => {
  const { userId } = req.params;

  const rank = await redis.zRevRank("leaderboard", userId);

  res.json({
    userId,
    rank: rank + 1,
  });
});
app.listen(3000, () => {
  console.log(`Server running on port ${PORT}`);
});
