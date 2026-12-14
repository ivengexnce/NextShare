const ErrorCodes = require('../errors/errorCodes');

const SCANNER_UA_PATTERN = /\b(masscan|zgrab|nikto|sqlmap|nmap|acunetix|gobuster|dirbuster|nuclei|wpscan|havij|nessus|openvas)\b/i;

/**
 * Lightweight bot & scanner protection middleware.
 * Blocks known vulnerability-scanner User-Agents on public routes.
 */
function botGuardMiddleware(req, res, next) {
  const ua = req.get('user-agent') || '';
  if (SCANNER_UA_PATTERN.test(ua)) {
    return res.status(403).json({
      success: false,
      code: ErrorCodes.UNAUTHORIZED || 'FORBIDDEN',
      message: 'Automated scanner traffic is blocked',
    });
  }
  return next();
}

module.exports = botGuardMiddleware;
