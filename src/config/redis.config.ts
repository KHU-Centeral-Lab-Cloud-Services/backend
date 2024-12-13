export default {
  appointment: {
    approve: {
      token: {
        key: (appointmentId: number, token: string) =>
          `appointment_${appointmentId}_token_${token}`,
        ttl: 2 * 24 * 60 * 60,
      },
    },
  },
  role: {
    userRole: {
      key: (userId: number) => `user_${userId}_role`,
      ttl: 30 * 60,
    },
  },
  auth: {
    token: {
      key: (token: string) => `auth_token_${token}`,
      ttl: 15 * 60,
    },
  },
  user: {
    token: {
      key: (id: number) => `user_${id}_tokens`,
      ttl: 24 * 60 * 60,
    },
  },
  report: {
    voice: {
      real_time_transcription: {
        queue: {
          key: (id: string) => `voice_transcription_${id}_queue`,
          ttl: 10 * 60,
        },
        active: {
          key: (id: string) => `voice_transcription_${id}_active`,
          ttl: 2 * 60 * 60,
        },
        userActiveSession: {
          key: (userId: number) => `voice_transcription_${userId}_active_session`,
          ttl: 2 * 60 * 60,
        },
      },
    },
  },
};
