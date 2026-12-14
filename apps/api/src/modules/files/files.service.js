const path = require('path');
const fs = require('fs').promises;
const Joi = require('joi');
const AppError = require('../../shared/errors/AppError');
const ErrorCodes = require('../../shared/errors/errorCodes');
const config = require('../../config');
const {
    generateShortCode,
    generateToken,
    hashToken,
    hashPassword,
    verifyPassword,
    timingSafeCompare,
    hashFile,
} = require('../../shared/utils/hash');
const FilesRepository = require('./files.repository');

// ─── Validation ────────────────────────────────────────────────────────────────
const uploadOptionsSchema = Joi.object({
    expiresIn: Joi.number().integer().min(1).max(30).optional()
        .description('Days until file link expires'),
    maxDownloads: Joi.number().integer().min(1).max(1000).optional(),
    password: Joi.string().min(4).max(72).optional(),
});

// ─── Magic-Byte Executable Check ──────────────────────────────────────────────
function isExecutableBinary(buffer) {
    if (!buffer || buffer.length < 4) return false;
    // ELF binary (Linux/Unix): 0x7F 'E' 'L' 'F'
    if (buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46) {
        return true;
    }
    // Windows PE / MZ executable: 'M' 'Z' (check PE header offset at 0x3C when present)
    if (buffer[0] === 0x4d && buffer[1] === 0x5a && buffer.length >= 64) {
        const peOffset = buffer.readUInt32LE(0x3c);
        if (peOffset > 0 && peOffset + 4 <= buffer.length) {
            if (buffer[peOffset] === 0x50 && buffer[peOffset + 1] === 0x45 && buffer[peOffset + 2] === 0x00 && buffer[peOffset + 3] === 0x00) {
                return true;
            }
        }
    }
    // Mach-O binary (macOS): 0xFEEDFACE / 0xFEEDFACF / 0xCAFEBABE
    const magicBE = buffer.readUInt32BE(0);
    if (magicBE === 0xfeedface || magicBE === 0xfeedfacf || magicBE === 0xcafebabe || magicBE === 0xcffaedfe || magicBE === 0xcefaedfe) {
        return true;
    }
    return false;
}

// ─── Service ───────────────────────────────────────────────────────────────────
const FilesService = {
    /**
     * Register an uploaded file (multer has already saved it to disk).
     * Returns the shareable file record including deleteToken.
     */
    async registerUpload(file, body, uploadedBy = 'anonymous', baseUrl = config.app.baseUrl) {
        if (!file) {
            throw new AppError('No file received', ErrorCodes.VALIDATION_ERROR, 400);
        }

        const { error, value } = uploadOptionsSchema.validate(body, { abortEarly: false });
        if (error) {
            // Clean up the orphaned file immediately
            await fs.unlink(file.path).catch(() => {});
            throw new AppError(error.details.map((d) => d.message).join('; '), ErrorCodes.VALIDATION_ERROR, 400);
        }

        const { expiresIn, maxDownloads, password } = value;

        // Inspect magic bytes for disguised executables & compute SHA-256 before hitting DB
        let sha256 = null;
        try {
            const fileData = await fs.readFile(file.path);
            if (isExecutableBinary(fileData)) {
                await fs.unlink(file.path).catch(() => {});
                throw new AppError('Executable binaries disguised as other file types are not permitted', ErrorCodes.INVALID_FILE_TYPE, 415);
            }
            sha256 = hashFile(fileData);
        } catch (err) {
            if (err instanceof AppError) throw err;
            // non-fatal if file stream couldn't be read for hash
        }

        // Generate unique short code
        let shortCode;
        let attempts = 0;
        do {
            shortCode = generateShortCode();
            attempts++;
        } while (attempts <= 5 && await FilesRepository.findByCode(shortCode));

        const expiresAt = expiresIn ?
            new Date(Date.now() + expiresIn * 24 * 60 * 60 * 1000) :
            null;

        // Generate cryptographically random delete token
        const deleteToken = `${generateToken()}${generateToken()}`;
        const deleteTokenHash = hashToken(deleteToken);
        const passwordHash = password ? hashPassword(password) : null;

        const record = await FilesRepository.create({
            shortCode,
            storedName: path.basename(file.path),
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            sha256,
            expiresAt,
            maxDownloads: maxDownloads || null,
            password: passwordHash,
            deleteTokenHash,
            uploadedBy,
        });

        const hostUrl = (baseUrl || config.app.frontendUrl || config.app.baseUrl || 'https://nextsharebymeet.vercel.app').replace(/\/+$/, '');
        const shareUrl = `${hostUrl}/f/${record.shortCode}`;
        return {
            shortCode: record.shortCode,
            shareUrl,
            deleteToken,
            hasPassword: !!passwordHash,
            originalName: record.originalName,
            size: record.size,
            mimeType: record.mimeType,
            sha256: record.sha256,
            expiresAt: record.expiresAt,
            maxDownloads: record.maxDownloads,
            createdAt: record.createdAt,
        };
    },

    /**
     * Resolve a short code to a file stream path.
     * Enforces expiry, download limits, and password.
     */
    async resolveDownload(shortCode, providedPassword = null) {
        const record = await FilesRepository.findByCodeWithPassword(shortCode);
        if (!record) throw new AppError('File not found', ErrorCodes.FILE_NOT_FOUND, 404);

        if (record.expiresAt && record.expiresAt < new Date()) {
            throw new AppError('This file link has expired', ErrorCodes.FILE_EXPIRED, 410);
        }

        if (record.maxDownloads && record.downloadCount >= record.maxDownloads) {
            throw new AppError('Download limit reached for this file', ErrorCodes.FILE_EXPIRED, 410);
        }

        if (record.password) {
            if (!providedPassword || !verifyPassword(providedPassword, record.password)) {
                throw new AppError('Valid password required to download this file', ErrorCodes.UNAUTHORIZED, 401);
            }
        }

        const filePath = path.join(path.resolve(config.upload.dir), record.storedName);

        // Confirm file still on disk
        try {
            await fs.access(filePath);
        } catch {
            throw new AppError('File data not found on server', ErrorCodes.STORAGE_ERROR, 404);
        }

        // Increment non-blocking
        setImmediate(() => FilesRepository.incrementDownloads(shortCode));

        return {
            filePath,
            originalName: record.originalName,
            mimeType: record.mimeType,
            size: record.size,
            sha256: record.sha256,
        };
    },

    /** Get file metadata (no file stream, no auth needed). */
    async getMeta(shortCode) {
        const record = await FilesRepository.findByCodeWithPassword(shortCode);
        if (!record) throw new AppError('File not found', ErrorCodes.FILE_NOT_FOUND, 404);

        return {
            shortCode: record.shortCode,
            originalName: record.originalName,
            mimeType: record.mimeType,
            size: record.size,
            sha256: record.sha256,
            downloadCount: record.downloadCount,
            maxDownloads: record.maxDownloads,
            hasPassword: !!record.password,
            expiresAt: record.expiresAt,
            createdAt: record.createdAt,
        };
    },

    /** Soft-delete a file record and remove from disk. Requires deleteToken or adminSecret. */
    async deleteFile(shortCode, deleteToken = null, adminSecret = null) {
        const record = await FilesRepository.findByCodeWithSecrets(shortCode);
        if (!record) throw new AppError('File not found', ErrorCodes.FILE_NOT_FOUND, 404);

        const isAdmin = Boolean(
            adminSecret &&
            config.app.adminSecret &&
            timingSafeCompare(adminSecret, config.app.adminSecret)
        );

        const isAuthorizedOwner = Boolean(
            deleteToken &&
            record.deleteTokenHash &&
            timingSafeCompare(hashToken(deleteToken), record.deleteTokenHash)
        );

        if (!isAdmin && !isAuthorizedOwner) {
            throw new AppError('You do not have permission to delete this file', ErrorCodes.FORBIDDEN, 403);
        }

        await FilesRepository.deactivate(shortCode);

        // Best-effort disk cleanup
        const filePath = path.join(path.resolve(config.upload.dir), record.storedName);
        await fs.unlink(filePath).catch(() => {});
    },
};

module.exports = FilesService;