import {legacyDestination} from './legacy-routes.mjs';
import {sanitizeRoute} from './route-privacy.mjs';
const target=new URL(legacyDestination(location.pathname.split('/').pop(),location.search,location.hash),location.href);
const clean=await sanitizeRoute(target.search,target.hash);location.replace('./index.html?'+clean.q+clean.hash);
