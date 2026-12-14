import {PanelTopBottomDashed} from "lucide-react";
import {getUserInfo, updateScreenJson} from "@/lib/actions/user.actions";
import CheckInDashboard from "@/components/CheckInDashboard";
import {JsonFieldEditor} from "@/components/json/JsonFieldEditor";

export const dynamic = "force-dynamic";

export default async function Page() {
    let user: any = {};
    try {
        user = await getUserInfo();
    } catch (e) {
        console.warn('Failed to fetch user info', e);
    }
    const analyticsJson = user?.analyticsJson;
    const checkIns = analyticsJson?.checkIns ?? [];
    const screenJson = user?.screenJson;


    return (
        <div className="p-4">
            <h1 className="h-12 flex flex-row gap-4 text-2xl font-bold w-auto">
                <PanelTopBottomDashed/> Check Ins
            </h1>

            <JsonFieldEditor
                json={screenJson}
                paths={[
                    {
                        path: "hideCheckInOnScreen",
                        label: "Hide Check In On Screen",
                        type: "bool",
                        tag: "check in settings",
                    }
                ]}
                action={updateScreenJson}
            />

            <CheckInDashboard checkIns={checkIns}/>
        </div>
    );
}