import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// rate limit generic per IP, dipakai endpoint POST (question, answer)
export async function checkRateLimit(
  key: string,
  ip: string,
  limit: number,
  windowSeconds: number
): Promise<boolean> {
  const redisKey = `ratelimit:${key}:${ip}`;
  const count = await redis.incr(redisKey);

  if (count === 1) {
    await redis.expire(redisKey, windowSeconds);
  }

  return count <= limit;
}

export async function hasVoted(questionId: string, ip: string): Promise<boolean> {
  const voteKey = `vote:${questionId}:${ip}`;
  const exists = await redis.get(voteKey);
  return exists !== null;
}

export async function markVoted(
  questionId: string,
  ip: string,
  windowSeconds: number
): Promise<void> {
  const voteKey = `vote:${questionId}:${ip}`;
  await redis.set(voteKey, "1", { ex: windowSeconds });
}

export async function unmarkVoted(questionId: string, ip: string): Promise<void> {
  const voteKey = `vote:${questionId}:${ip}`;
  await redis.del(voteKey);
}

export async function incrementUpvoteBuffer(questionId: string): Promise<void> {
  const bufferKey = `upvote_buffer:${questionId}`;
  await redis.incr(bufferKey);
}

export async function decrementUpvoteBuffer(questionId: string): Promise<void> {
  const bufferKey = `upvote_buffer:${questionId}`;
  await redis.decr(bufferKey);
}

// getdel atomic: ambil nilai buffer sekaligus reset, biar gak double-count saat flush
export async function getAndResetUpvoteBuffer(questionId: string): Promise<number> {
  const bufferKey = `upvote_buffer:${questionId}`;
  const value = await redis.getdel<number>(bufferKey);
  return value ?? 0;
}

export async function getPendingUpvoteBufferKeys(): Promise<string[]> {
  const keys = await redis.keys("upvote_buffer:*");
  return keys.map((key) => key.replace("upvote_buffer:", ""));
}