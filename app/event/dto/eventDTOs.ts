import { Status } from "@/lib/constants";

export interface EventInfo {
    id: number;
    name: string | null;
    picture: string | null;
    eventBirthday: Date | null;
    status: Status | null;
    isPaid: boolean;
}