export const getDefaultRoute = (role) => {
  if (role === 'jobseeker') return '/jobseeker/dashboard';
  if (role === 'employer') return '/employer/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/';
};
