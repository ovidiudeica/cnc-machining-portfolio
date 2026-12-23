import {legacyDestination} from './legacy-routes.mjs';
location.replace(legacyDestination(location.pathname.split('/').pop(),location.search,location.hash));
