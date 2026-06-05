export type RouteParams = {
  [key: string]: string;
};

export type RouteConfig = {
  path: string;
  name: string;
};

// Route configuration
// NOTE: FasoJobs MVP — la taxonomie /jobs/* et les pages marketing
// (faq, pricing, changelog, job-alerts) ont été supprimées (Phase 0).
// Les routes /offres, /dashboard, /admin seront ajoutées au fil du MVP.
export const routes: RouteConfig[] = [
  {
    path: '/',
    name: 'Accueil',
  },
  {
    path: '/jobs',
    name: 'Offres',
  },
  {
    path: '/jobs/[slug]',
    name: "Détail de l'offre",
  },
  {
    path: '/about',
    name: 'À propos',
  },
  {
    path: '/contact',
    name: 'Contact',
  },
];

// Helper function to match a path against route configurations
export function matchRoute(path: string): RouteConfig | undefined {
  return routes.find((route) => {
    // Check if route has dynamic parameters (contains [param] syntax)
    if (route.path.includes('[')) {
      // Convert route path to regex pattern
      const pattern = route.path
        .replace(/\[([^\]]+)\]/g, '([^/]+)') // Replace [param] with regex capture group
        .replace(/\//g, '\\/'); // Escape forward slashes
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(path);
    }
    return route.path === path;
  });
}

// Helper function to extract params from dynamic route
export function extractParams(
  path: string,
  route: RouteConfig
): Record<string, string> {
  // If the route doesn't contain dynamic parameters, return empty object
  if (!route.path.includes('[')) {
    return {};
  }

  const pattern = route.path
    .replace(/\[([^\]]+)\]/g, '([^/]+)') // Replace [param] with regex capture group
    .replace(/\//g, '\\/'); // Escape forward slashes
  const regex = new RegExp(`^${pattern}$`);
  const matches = path.match(regex);

  if (!matches) {
    return {};
  }

  const params: Record<string, string> = {};
  const paramNames =
    route.path.match(/\[([^\]]+)\]/g)?.map((p) => p.slice(1, -1)) || [];

  paramNames.forEach((name, index) => {
    params[name] = matches[index + 1];
  });

  return params;
}
