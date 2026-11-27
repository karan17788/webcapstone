export const DEMO_SEED_PREFIX = 'sprintflow-capstone-demo-v1';

export function demoSeedKey(type, key) {
  return `${DEMO_SEED_PREFIX}:${type}:${key}`;
}

export function demoSeedPattern() {
  return new RegExp(`^${DEMO_SEED_PREFIX}:`);
}

export function assertSafeDemoDatabase(confirmationVariable) {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Demo data operations are allowed only when NODE_ENV=development');
  }
  if (process.env[confirmationVariable] !== '1') {
    throw new Error(`Set ${confirmationVariable}=1 to explicitly confirm this demo data operation`);
  }
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) throw new Error('MONGO_URI is required');

  let databaseName;
  try {
    const uri = new URL(mongoUri);
    databaseName = uri.searchParams.get('dbName')
      || decodeURIComponent(uri.pathname.split('/').filter(Boolean)[0] || '');
  } catch {
    throw new Error('MONGO_URI must be a valid MongoDB connection string');
  }

  const declaredDatabase = process.env.SPRINTFLOW_DEMO_DATABASE?.trim();
  if (!databaseName || !declaredDatabase || databaseName !== declaredDatabase) {
    throw new Error('MONGO_URI must target the database named by SPRINTFLOW_DEMO_DATABASE');
  }
  if (!/(?:^|[-_])(demo|dev|development)(?:$|[-_])/i.test(databaseName)) {
    throw new Error('The target database name must include a separated demo, dev, or development marker');
  }
  return databaseName;
}
