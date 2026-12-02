const jwt = require('jsonwebtoken');
const User = require('../models/user');

const authenticate = async (req, res, next, requireSuperadmin) => {
  try {
    const authorization = req.header('Authorization') || '';
    if (!authorization.startsWith('Bearer ')) {
      return res.status(401).send({ error: 'Please authenticate.' });
    }

    const token = authorization.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).send({ error: 'Please authenticate.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      _id: decoded._id,
      'tokens.token': token,
    });

    if (!user || (requireSuperadmin && user.role !== 'superadmin')) {
      return res.status(401).send({ error: 'Please authenticate.' });
    }

    req.token = token;
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).send({ error: 'Please authenticate.' });
  }
};

const simple = (req, res, next) => authenticate(req, res, next, false);
const enhance = (req, res, next) => authenticate(req, res, next, true);

module.exports = { simple, enhance };
