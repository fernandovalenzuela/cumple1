import { redirect } from "next/navigation";
import { AccountType, ONBOARDING } from "@/lib/constants";
import { getCurrentSession, SessionType } from "@/lib/auth/session";
import { AccountRepository } from "@/account/AccountRepository";
import OnboardingEnd from "./OnboardingEnd";

export default async function Page(){
    const session=await getCurrentSession();
    if(!session){
        redirect("/login");
    }
    if(session.accountId===undefined){
        throw new Error("La sesión no contiene accountId.");
    }
    const repository=new AccountRepository();
    const account=await repository.findById(session.accountId);
    if(!account){
        throw new Error(`Cuenta inexistente. AccountId: ${session.accountId}`);
    }
    const allowEmailEdit = !(
        session.type === SessionType.AccountLogin &&
        session.accountType === AccountType.Organizer &&
        session.eventId !== undefined
    );
console.log("## allowEmailEdit", allowEmailEdit);
    async function handleNext() {
        "use server";

        const currentSession = await getCurrentSession();
console.log("##3 currentSession?.type", currentSession?.type);
console.log("##3 currentSession.accountType", currentSession?.accountType);
console.log("##3 currentSession.eventId", currentSession?.eventId);

        if (
            currentSession?.type === SessionType.AccountLogin &&
            currentSession.accountType === AccountType.Organizer &&
            currentSession.eventId !== undefined
        ) {
            redirect("/organizer/admin");
        }

        redirect("/notImplementedYet");
    }

    return(
        <OnboardingEnd
            currentStep={ONBOARDING.totalSteps}
            totalSteps={ONBOARDING.totalSteps}
            contactEmail={account.email}
            loading={false}
            onNext={handleNext}
            allowEmailEdit={allowEmailEdit}
        />
    );
}