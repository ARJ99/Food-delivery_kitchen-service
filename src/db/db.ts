import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from "./schema"
import { defineRelations } from 'drizzle-orm';

const sql = neon(process.env.DATABASE_URL!);
const relations = defineRelations(schema);
export const db = drizzle({ client: sql, relations });
// const db = drizzle({ client: sql }); This is for plain queries without relations.