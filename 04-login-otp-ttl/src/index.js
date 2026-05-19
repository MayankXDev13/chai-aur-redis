import express from "express";
import Redis from "ioredis";

const app = express();
const redis = new Redis(process.env.REDIS_URL);

app.use(express.json());

function otpKey(phone) {
  return `otp:${phone}`;
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

app.post("/otp", async (req, res) => {
  const { phone } = req.body;
  const otp = generateOTP();
  await redis.setex(otpKey(phone), 30, otp); // OTP valid for 30 seconds
  res.json({ message: "OTP sent", otp }); // IN real application, send OTP via Twilio, SMS, or other
});

app.post("/otp/verify", async (req, res) => {
  const { phone, otp } = req.body;
  const savedOTP = await redis.get(otpKey(phone));

  if (!savedOTP) {
    return res.status(400).json({ message: "OTP expired or not found" });
  }

  if (savedOTP !== otp) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  await redis.del(otpKey(phone));
  res.json({ message: "OTP Verified successfully" });
});

app.get("/otp/:phone/ttl", async (req, res) => {
  const ttl = await redis.ttl(otpKey(req.params.phone));
  res.json({ ttl });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
