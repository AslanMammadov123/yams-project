// Giriş yapmamış kullanıcıyı login sayfasına yollar
export function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

// Sadece verilen rol geçebilir: requireRole('admin')
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.redirect('/login');
    if (req.session.user.role !== role) {
      return res.status(403).render('error', {
        title: '403',
        message: 'You do not have permission for this page.'
      });
    }
    next();
  };
}
