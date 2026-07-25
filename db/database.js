import pkg from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"

let prisma;

export async function connectDB() {
    try {
        const { PrismaClient } = pkg
        const pool = new pg.Pool({
            connectionString: process.env.DATABASE_URL
        });

        const adapter = new PrismaPg(pool);

        prisma = new PrismaClient({
            adapter
        });

        await prisma.$connect();

        const currTime = await prisma.$queryRaw`SELECT now() as currTime`;

        console.log("Database connected:", currTime);

    } catch (error) {
        console.error(error);
        throw new Error('Failed to connect to the database', error)
    }
}

export { prisma };