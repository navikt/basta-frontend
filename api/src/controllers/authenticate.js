// AUTHENTICATION CHECK — Nais sidecar injects the Authorization header
exports.ensureAuthenticated = () => {
  return (req, res, next) => {
    const authHeader = req.headers['authorization']
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return next()
    }
    if (
      req.get('Accept')?.includes('text/html') ||
      (req.get('Sec-Fetch-Dest') === 'document' && req.get('Sec-Fetch-Mode') === 'navigate')
    ) {
      return res.redirect(`/oauth2/login?redirect=${encodeURIComponent(req.originalUrl)}`)
    }
    res.status(401).send('Unauthorized')
  }
}
