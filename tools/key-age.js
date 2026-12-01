#!/usr/bin/env node
/* Is the Resend sending key due for rotation?

     node tools/key-age.js

   Nothing expires a Resend API key, so a key stays valid until someone
   decides otherwise — which in practice means never, and a key that has been
   pasted around for a year is a key nobody can account for.

   This is a date held in the repository, not a lookup: the probe that runs
   beside it deliberately carries no Resend credentials, and giving CI a
   read-capable key so it could ask about a sending key would be a worse trade
   than writing a date down.

   So: update KEY_ISSUED whenever the key is rotated. That is the whole
   maintenance burden, and it is the thing to do at the same moment as pasting
   the new value into Vercel.

   Exits 1 once the key is older than MAX_AGE_DAYS, which is what makes CI
   raise it. A warning inside a passing run would never be seen — GitHub only
   mails on failure. */

/* Issued from the Resend dashboard on this date and pasted straight into
   Vercel, so this one never passed through a chat transcript. */
const KEY_ISSUED = '2026-12-01';
const MAX_AGE_DAYS = 90;

const issued = new Date(KEY_ISSUED + 'T00:00:00Z');
if (isNaN(issued)) {
  console.error(`KEY_ISSUED is not a date: ${KEY_ISSUED}`);
  process.exit(1);
}

const days = Math.floor((Date.now() - issued.getTime()) / 86400000);
const left = MAX_AGE_DAYS - days;

if (days < 0) {
  console.error(`KEY_ISSUED is in the future (${KEY_ISSUED}). Fix the date.`);
  process.exit(1);
}

if (left > 0) {
  console.log(`OK  RESEND_API_KEY is ${days} day(s) old. Rotate in ${left} day(s).`);
  process.exit(0);
}

console.error(`ROTATE  RESEND_API_KEY was issued ${days} day(s) ago (${KEY_ISSUED}), past the ${MAX_AGE_DAYS}-day mark.`);
console.error(`
  1. Resend > API Keys > Create API Key. Name it, permission "Sending access".
  2. Vercel > sevenam > Settings > Environment Variables > Production.
     Edit RESEND_API_KEY, paste the new value, save as Secret.
  3. REDEPLOY. A variable only reaches deployments built after it was set.
  4. Delete the old key in Resend once the new one is live.
  5. Set KEY_ISSUED in tools/key-age.js to today and commit, or this keeps firing.

  Confirm with: node tools/probe-lead.js`);
process.exit(1);
