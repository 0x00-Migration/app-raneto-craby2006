function routeLogout(config) {
  return function (req, res) {
    const clearDesktopSession = config.desktopSession
      ? config.desktopSession.clear()
      : Promise.resolve();
    req.session.destroy((err) => {
      if (err) {
        console.error('Error destroying session:', err);
      }
      clearDesktopSession.then(() => {
        res.clearCookie(config.session_name || 'raneto.sid');
        res.redirect(`${config.base_url}/`);
      }).catch((clearError) => {
        console.error('Error clearing desktop login:', clearError);
        res.status(500).send('Unable to clear login session');
      });
    });
  };
}

// Exports
export default routeLogout;
