import jwt from 'jsonwebtoken';

export const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be defined in production');
    }
    console.warn('JWT_SECRET is not set. Using fallback development secret.');
    return 'collabsphere_dev_jwt_secret';
  }
  return process.env.JWT_SECRET;
};

export const generateToken = (res, userId) => {
  const token = jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: '7d',
  });

  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};
