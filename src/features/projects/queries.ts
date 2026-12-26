import "server-only";
import { connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "../../db";
import { projects } from "../../db/schema";
export async function getProjects() { await connection(); return db.select().from(projects).where(eq(projects.published, true)).orderBy(asc(projects.sort), asc(projects.id)); }