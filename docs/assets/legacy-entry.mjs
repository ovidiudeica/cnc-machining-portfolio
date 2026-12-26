import {legacyDestination} from './legacy-routes.mjs';
// Legacy documents intentionally disallow fetch. Native shell validates the public destination again before rendering.
location.replace(legacyDestination(location.pathname.split('/').pop(),location.search,location.hash));
