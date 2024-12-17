const defaultTracker = (req: Record<string, any>): Promise<string> => {
  return (
    req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown'
  );
};

export default {
  throttlers: {
    default: [
      {
        name: 'short',
        ttl: 60 * 1000,
        limit: 100,
        getTracker: defaultTracker,
      },
    ],
    public: {
      short: {
        ttl: 60 * 1000,
        limit: 10,
        getTracker: defaultTracker,
      },
    },
    api: {
      short: {
        ttl: 60 * 1000,
        limit: 1000,
        getTracker: defaultTracker,
      },
    },
  },
};
