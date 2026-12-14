const { isCrawlerUserAgent, recordUniqueVisitor } = require('../utils/visitors');

async function visitorMiddleware(req, _res, next) {
  try {
    const ua = req.get('user-agent') || '';
    if (!isCrawlerUserAgent(ua)) {
      await recordUniqueVisitor('visitors:global', req.ip || 'unknown');
    }
  } catch (_) {}
  next();
}

module.exports = visitorMiddleware;
