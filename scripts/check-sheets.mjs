import { readFileSync } from 'node:fs';
import { GoogleAuth } from 'google-auth-library';

const credentials = JSON.parse(
  readFileSync(process.env.GOOGLE_SHEETS_CREDENTIALS, 'utf8'),
);

const auth = new GoogleAuth({
  credentials,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});
const client = await auth.getClient();
const { token } = await client.getAccessToken();

const url =
  `https://sheets.googleapis.com/v4/spreadsheets/${process.env.GOOGLE_SHEETS_ID}` +
  `?fields=properties.title,sheets.properties.title`;

const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
console.log(res.status, JSON.stringify(await res.json(), null, 2));