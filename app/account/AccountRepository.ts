import { sql } from "@/lib/db";
import { AccountInfo,AccountCredentials } from "./dto/accountDTOs";
import { AccountType } from "@/lib/constants";

export class AccountRepository{

    async findById(accountId: number): Promise<AccountInfo | null> {

        const rows = await sql<AccountInfo[]>`
            SELECT id, email,country
            FROM "birthdayAccounts"
            WHERE id = ${accountId}
        `;

        if (rows.length === 0) {
            return null;
        }

        return {
            id: rows[0].id,
            email: rows[0].email,
            country: rows[0].country,
        };
    }

    async updateEmail(accountId:number,email:string):Promise<void>{

        await sql`
            UPDATE "birthdayAccounts"
            SET
                email=${email}, updated_at=NOW()
            WHERE id=${accountId}
        `;

    }

    async findCredentialsByEmail(email: string): Promise<AccountCredentials | null> {
        const rows = await sql<AccountCredentials[]>`
            SELECT  id, email,"passwordHash","accountType","isActive"
            FROM "birthdayAccounts"
            WHERE lower(email) = ${email.trim().toLowerCase()}
            LIMIT 1
        `;

        if (rows.length === 0) {
            return null;
        }

        const accountTypeMap: Record<string, AccountType> = {
            organizer: AccountType.Organizer,
            partner: AccountType.Partner,
            webmaster: AccountType.Webmaster,
        };

        const account = rows[0];
        const accountType = accountTypeMap[String(account.accountType)];

        if (accountType === undefined) {
            console.error("Tipo de cuenta desconocido en DB:", account.accountType);
            throw new Error("Tipo de cuenta inválido en la base de datos.");
        }

        return {
            ...account,
            accountType,
        };
    }

}