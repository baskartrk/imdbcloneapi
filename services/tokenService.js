const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { UserToken } = require('../models');

class TokenService {
  constructor() {
    this.secretKey = process.env.JWT_SECRET || 'your-secret-key';
    this.accessTokenExpiry = '7d';
  }
  
  generateToken(payload, expiresIn = this.accessTokenExpiry) {
    return jwt.sign(payload, this.secretKey, { expiresIn });
  }

  verifyToken(token) {
    try {
      console.log(token, this.secretKey);
      return jwt.verify(token, this.secretKey);
    } catch (error) {
      return null;
    }
  }

  generateTokenHash(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async storeToken(userId, token, userAgent = null) {
    console.log("XXXXXXXXXXXXXXXXXXXXXXXYYYYYYYZZZ");
    const decoded = this.verifyToken(token);
    if (!decoded) {
      throw new Error('Invalid token');
    }

    const expiresAt = new Date(decoded.exp * 1000);
    const tokenHash = this.generateTokenHash(token);

    return await UserToken.create({
      userId,
      token,
      tokenHash,
      tokenType: 'access',
      expiresAt,
      userAgent
    });
  }

  async validateToken(token) {
    // First verify the JWT
    const decoded = this.verifyToken(token);
    console.log(decoded);
    if (!decoded) {
      return { valid: false, reason: 'Invalid token' };
    }

    const tokenHash = this.generateTokenHash(token);

    const tokenRecord = await UserToken.findOne({
      where: {
        tokenHash: tokenHash,
        isActive: true,
        expiresAt: {
          [require('sequelize').Op.gt]: new Date()
        }
      }
    });

    if (!tokenRecord) {
      return { valid: false, reason: 'Token not found or expired' };
    }

    await tokenRecord.update({ lastUsedAt: new Date() });

    return { 
      valid: true, 
      userId: tokenRecord.userId,
      tokenRecord 
    };
  }

  async invalidateToken(token) {
    const tokenHash = this.generateTokenHash(token);
    const tokenRecord = await UserToken.findOne({
      where: { tokenHash: tokenHash }
    });

    if (tokenRecord) {
      await tokenRecord.update({ isActive: false });
      return true;
    }

    return false;
  }

}

module.exports = new TokenService();
