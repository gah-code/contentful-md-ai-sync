// import 'dotenv/config';

// import 'dotenv/config';

// export const env = {
//   SPACE: process.env.CONTENTFUL_SPACE_ID,
//   ENVIRONMENT: process.env.CONTENTFUL_ENVIRONMENT || 'master',
//   DELIVERY_TOKEN: process.env.CONTENTFUL_DELIVERY_TOKEN,
//   LOCALE: process.env.CONTENTFUL_LOCALE || 'en-US',
//   MOCK: String(process.env.MOCK_CONTENTFUL || 'true').toLowerCase() === 'true',
// };

import 'dotenv/config';

export const env = {
  get SPACE() {
    return process.env.CONTENTFUL_SPACE_ID;
  },
  get ENVIRONMENT() {
    return process.env.CONTENTFUL_ENVIRONMENT || 'master';
  },
  get DELIVERY_TOKEN() {
    return process.env.CONTENTFUL_DELIVERY_TOKEN;
  },
  get LOCALE() {
    return process.env.CONTENTFUL_LOCALE || 'en-US';
  },
  // compute MOCK dynamically each read
  get MOCK() {
    return (
      String(process.env.MOCK_CONTENTFUL || 'true').toLowerCase() === 'true'
    );
  },
};
