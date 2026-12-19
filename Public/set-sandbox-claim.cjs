// Run this only in a trusted environment with Firebase Admin SDK credentials.
// Usage: node set-sandbox-claim.cjs tester@example.com
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

async function main() {
  const email = String(process.argv[2] || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    throw new Error('Usage: node set-sandbox-claim.cjs tester@example.com');
  }

  initializeApp({
    credential: applicationDefault(),
    projectId: 'geo-history-eg'
  });

  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  const claims = { ...(user.customClaims || {}), geoHistoryTester: true };
  await auth.setCustomUserClaims(user.uid, claims);

  console.log(`Enabled geoHistoryTester for ${email} (${user.uid}).`);
  console.log('The user must sign out and sign in again, or force-refresh the ID token.');
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
