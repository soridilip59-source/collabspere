import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { notFound, errorHandler } from '../middleware/errorMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

describe('errorMiddleware', () => {
  it('sets 404 on notFound and passes an Error to next', () => {
    const req = { originalUrl: '/api/missing' };
    const res = createMockRes();
    let capturedErr = null;

    notFound(req, res, (err) => {
      capturedErr = err;
    });

    assert.equal(res.statusCode, 404);
    assert.match(capturedErr.message, /\/api\/missing/);
  });

  it('formats LIMIT_FILE_SIZE as 413', () => {
    const res = createMockRes();
    const err = { code: 'LIMIT_FILE_SIZE', message: 'File too large' };

    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 413);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /5 MB/);
  });

  it('formats Mongoose duplicate key (11000) as 409', () => {
    const res = createMockRes();
    const err = { code: 11000, keyValue: { email: 'a@b.com' }, message: 'dup' };

    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /email/);
  });

  it('formats Mongoose CastError as 400', () => {
    const res = createMockRes();
    const err = { name: 'CastError', message: 'Cast failed' };

    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  });
});

describe('authMiddleware.protect', () => {
  it('rejects requests without a token with 401', async () => {
    const req = { cookies: {}, headers: {} };
    const res = createMockRes();
    let capturedErr = null;

    await protect(req, res, (err) => {
      capturedErr = err;
    });

    assert.equal(res.statusCode, 401);
    assert.match(capturedErr.message, /no token provided/i);
  });

  it('rejects requests with an invalid JWT with 401', async () => {
    const req = { cookies: {}, headers: { authorization: 'Bearer invalid.jwt.token' } };
    const res = createMockRes();
    let capturedErr = null;

    await protect(req, res, (err) => {
      capturedErr = err;
    });

    assert.equal(res.statusCode, 401);
    assert.match(capturedErr.message, /invalid or expired/i);
  });
});
