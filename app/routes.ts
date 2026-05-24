import { type RouteConfig, index, layout, route, prefix } from '@react-router/dev/routes';

const devRoutes = import.meta.env.DEV
  ? prefix('dev', [route('components', 'dev/components.tsx')])
  : [];

export default [
  // Public pages
  index('routes/landing.tsx'),
  route('login', 'routes/login.tsx'),
  route('register', 'routes/register.tsx'),
  route('forgot-password', 'routes/forgot-password.tsx'),
  route('reset-password', 'routes/reset-password.tsx'),
  route('verify-email', 'routes/verify-email.tsx'),
  route('onboarding', 'routes/onboarding.tsx'),

  // System pages
  route('offline', 'routes/offline.tsx'),
  route('maintenance', 'routes/maintenance.tsx'),
  route('500', 'routes/error-page.tsx'),

  // App layout (authenticated)
  layout('routes/app-layout.tsx', [
    route('home', 'routes/home.tsx'),
    route('explore', 'routes/explore.tsx'),
    route('search', 'routes/search-results.tsx'),
    route('trending', 'routes/trending.tsx'),
    route('latest', 'routes/latest.tsx'),
    route('newly-added', 'routes/newly-added.tsx'),
    route('completed', 'routes/completed.tsx'),
    route('category/:slug', 'routes/category.tsx'),
    route('novel/:slug', 'routes/novel-detail.tsx'),
    route('novel/:slug/chapters', 'routes/chapter-list.tsx'),
    route('notifications', 'routes/notifications.tsx'),
    route('profile', 'routes/profile.tsx'),
    ...prefix('settings', [
      index('routes/settings.tsx'),
      route('appearance', 'routes/settings-appearance.tsx'),
      route('reader', 'routes/settings-reader.tsx'),
    ]),
    route('library', 'routes/library.tsx'),
    route('library/:tab', 'routes/library-with-tab.tsx'),
  ]),

  // Reader (no layout)
  route('reader/:slug/:chapter', 'routes/reader.tsx'),

  // 404
  route('*', 'routes/not-found.tsx'),

  ...devRoutes,
] satisfies RouteConfig;
