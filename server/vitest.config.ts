import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 30000,
    hookTimeout: 60000,
    env: {
      NODE_ENV: 'test',
      // Use the locally installed MongoDB instead of downloading one.
      MONGOMS_SYSTEM_BINARY: process.env.MONGOMS_SYSTEM_BINARY ?? 'C:/Program Files/MongoDB/Server/6.0/bin/mongod.exe',
      IP_HASH_SALT: 'test-salt',
    },
  },
});
