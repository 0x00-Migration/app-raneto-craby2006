import { timingSafeEqual } from 'node:crypto';

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function routeLogin(config) {
  return function (req, res) {
    const credential = config.credentials.find(
      (c) =>
        safeEqual(req.body.username, c.username) &&
        safeEqual(req.body.password, c.password),
    );

    if (credential) {
      req.session.loggedIn = true;
      req.session.username = credential.username;
      req.session.save((error) => {
        if (error) return res.status(500).json({ status: 0, message: 'Unable to persist login session' });
        if (config.desktopSession) {
          config.desktopSession.persist(credential.username).then(() => res.json({
            status: 1,
            message: config.lang.api.loginSuccessful,
          })).catch((persistError) => {
            console.error('Unable to persist desktop login:', persistError);
            res.status(500).json({ status: 0, message: 'Unable to persist login session' });
          });
          return;
        }
        res.json({
          status: 1,
          message: config.lang.api.loginSuccessful,
        });
      });
      return;
    }

    res.json({
      status: 0,
      message: config.lang.api.invalidCredentials,
    });
  };
}

// Exports
export default routeLogin;
