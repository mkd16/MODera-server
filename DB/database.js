import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"

let prisma;

export async function connectDB() {
    try {
        const pool = new pg.Pool({
            connectionString: process.env.DATABASE_URL
        });

        const adapter = new PrismaPg(pool);

        prisma = new PrismaClient({
            adapter
        });

        await prisma.$connect();

        const users = await prisma.$queryRaw`SELECT now() as currTime`;

        console.log("Database connected:", users);

    } catch(error) {
        console.error(error);
    }
}

export { prisma };