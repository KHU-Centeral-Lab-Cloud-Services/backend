import * as process from 'process';

export default () => ({
  mongo: {
    uri: process.env.MONGO_DB_URI,
    db: process.env.MONGO_DB_DATABASE,
  },
  jwt: {
    secret: process.env.JWT_SECRET_KEY,
  },
});
