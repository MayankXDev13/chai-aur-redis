import { Job, Worker } from "bullmq";
import { connection } from "./queue";

const emailWorker = new Worker(
  "emails",
  async (job) => {
    console.log("Processing email job...", job.id, job.name, job.data);
    (await new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 1500);
    }),
      console.log("Email Job completed!", job.id, job.name, job.data));
  },
  { connection },
);

emailWorker.on("completed", (job) => {
  console.log("Job completed!", job.id, job.name, job.data);
});

emailWorker.on("failed", (job, error) => {
  console.log("Job failed!", job.id, job.name, job.data, error.message);
});
