// // Placeholder Contentful client setup
// // Will later use contentful.createClient({ space, accessToken })

// export const getContentfulClient = () => {
//   const mockMode = process.env.MOCK_CONTENTFUL === 'true';
//   if (mockMode) return null; // placeholder
//   // TODO: add Contentful SDK init later
// };

// import { createClient } from 'contentful';
// import { env } from './env.js';

// export const getDeliveryClient = () => {
//   if (!env.SPACE || !env.ENVIRONMENT || !env.DELIVERY_TOKEN) {
//     throw new Error(
//       'Missing Contentful Delivery credentials. Check CONTENTFUL_SPACE_ID, CONTENTFUL_ENVIRONMENT, and CONTENTFUL_DELIVERY_TOKEN in your .env'
//     );
//   }
//   return createClient({
//     space: env.SPACE,
//     environment: env.ENVIRONMENT,
//     accessToken: env.DELIVERY_TOKEN,
//     // host: default (cdn.contentful.com) — published content only
//   });
// };

// Fix: default import, then destructure
import contentful from 'contentful';
import { env } from './env.js';

const { createClient } = contentful;

export const getDeliveryClient = () => {
  if (!env.SPACE || !env.ENVIRONMENT || !env.DELIVERY_TOKEN) {
    throw new Error(
      'Missing Contentful Delivery credentials. Set CONTENTFUL_SPACE_ID, CONTENTFUL_ENVIRONMENT, CONTENTFUL_DELIVERY_TOKEN.'
    );
  }
  return createClient({
    space: env.SPACE,
    environment: env.ENVIRONMENT,
    accessToken: env.DELIVERY_TOKEN,
  });
};
