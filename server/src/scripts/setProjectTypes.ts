// One-off: saves `types` on the projects that existed before the field did.
// Goes through the admin API, so it needs the admin password but no database access.
// Deploy the server first, then from server/:
//   ADMIN_PASSWORD=... npx ts-node src/scripts/setProjectTypes.ts
import dotenv from 'dotenv';
import type { ProjectType } from '../models/project';

dotenv.config();

const API_URL = process.env.API_URL || 'https://vibecoded-portfolio-server.vercel.app/api';

// Projects not listed here keep the types they already have ('all' unless changed since).
const TYPES_BY_ID: Record<string, ProjectType[]> = {
  '6a8c5083054f989a5ca9a8b7': ['all', 'featured', 'top'], // Vistapex Predictions
  '6a8c4f98054f989a5ca9a8a9': ['all', 'featured', 'top'], // Vistapex - Cross-Chain Perpetual Futures
  '6a8c4c46c2ac372dbb9592f6': ['all', 'featured', 'top'], // Xyra Perps
  '6a8c4954da84a00a40438711': ['all', 'featured', 'top'], // Caddy Finance
  '6b2b69e5dc1abc35455933c2': ['all', 'featured'], // Savvo
};

async function request(path: string, init?: RequestInit) {
  const res = await fetch(`${API_URL}${path}`, init);
  const body = await res.json();
  if (!res.ok) throw new Error(`${path}: ${res.status} ${body.error}`);
  return body;
}

async function main() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error('Set ADMIN_PASSWORD first.');

  const projects: { _id: string; title: string; types?: ProjectType[] }[] = await request('/projects');
  // An older server would accept the updates below but silently drop the field.
  if (!projects.every((project) => project.types)) {
    throw new Error('This server does not have the types field yet. Deploy it first.');
  }

  for (const project of projects) {
    const types = TYPES_BY_ID[project._id] ?? project.types;
    const saved = await request(`/projects/${project._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify({ types }),
    });
    if (saved.types?.join() !== types?.join()) throw new Error(`${project.title}: types were not saved.`);
    console.log(`${project.title}: ${saved.types.join(', ')}`);
  }
}

main().catch((error) => {
  console.error((error as Error).message);
  process.exit(1);
});
