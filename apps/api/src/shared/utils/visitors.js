const config = require('../../config');
const { client } = require('../../config/redis');
const { hashIp } = require('../utils/hash');

/**
 * Check if a User-Agent belongs to known automated crawlers or bots
 * so visitor counters reflect human traffic rather than scraper noise.
 */
function isCrawlerUserAgent(userAgent = '') {
  if (!userAgent || typeof userAgent !== 'string') return false;
  return /\b(bot|crawler|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|bingpreview|yandex|baiduspider|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|scrapy|python-requests|headlesschrome|phantomjs|puppeteer|playwright)\b/i.test(
    userAgent,
  );
}

/**
 * Record an anonymized visitor hash in Redis with a bounded 90-day retention TTL.
 */
async function recordUniqueVisitor(redisKey, rawIp) {
  try {
    if (client.isOpen === false) return;
    const visitorHash = hashIp(rawIp, config.app.ipHashSecret);
    await client.sAdd(redisKey, visitorHash);
    if (typeof client.expire === 'function') {
      await client.expire(redisKey, config.cache.visitorRetentionTtl);
    }
  } catch (_) {}
}

module.exports = {
  isCrawlerUserAgent,
  recordUniqueVisitor,
};
