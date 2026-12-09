"use client";

import {Accordion, AccordionItem, AccordionTrigger, AccordionContent} from "@/components/ui/accordion";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {useDirtyState} from "@/stores/user-store";
import {JsonFieldEditor} from "@/components/json/JsonFieldEditor";
import {updateScreenJson} from "@/lib/actions/user.actions";


type RGBA = { r: number; g: number; b: number; a: number };

interface TeeSettingsEditorProps {
    localJson: any;
    updateJson: (newJson: any) => void;
}

export function TeeSettingsEditor({localJson, updateJson}: TeeSettingsEditorProps) {
    const {
        whiteTeeLabel,
        yellowTeeLabel,
        redTeeLabel,
        TeeColourWhite,
        TeeColourYellow,
        TeeColourRed,
    } = localJson;
    const {setDirty} = useDirtyState();

    const rgbaToHex = (rgba: RGBA) =>
        `#${[rgba.r, rgba.g, rgba.b]
            .map((v) => v.toString(16).padStart(2, "0"))
            .join("")}`;

    const hexToRgba = (hex: string): RGBA => {
        const clean = hex.replace("#", "");
        return {
            r: parseInt(clean.substring(0, 2), 16),
            g: parseInt(clean.substring(2, 4), 16),
            b: parseInt(clean.substring(4, 6), 16),
            a: 255,
        };
    };

    function updateField(key: string, value: any) {
        const newJson = {
            ...localJson,
            [key]: value,
        };
        setDirty(true);
        updateJson(newJson);
    }

    return (
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="tee-settings">
                <AccordionTrigger className="text-lg font-semibold">
                    Settings and Colours
                </AccordionTrigger>

                <AccordionContent>
                    <div className="rounded-lg border p-4 space-y-6">
                        <JsonFieldEditor
                            json={localJson}
                            paths={[
                                {
                                    path: "hideHolesOnScreen",
                                    label: "Hide Holes On Screen",
                                    type: "bool",
                                    tag: "general course settings",
                                },
                                {
                                    path: `hideHandicapOnScreen`,
                                    label: "Hide Handicap On Screen",
                                    type: "bool",
                                    tag: "general course settings",
                                    placeholder: false,
                                },
                                {
                                    path: `handicapLoginURL`,
                                    label: "Handicap Calculator URL (Leave blank for built-in calculator)",
                                    type: "text",
                                    tag: "general course settings",
                                    dependencies: [{path: "hideHandicapOnScreen", value: false}]
                                },
                                {
                                    path: "whiteTeeLabel",
                                    label: "Back Tee Label",
                                    type: "text",
                                    tag: "back tee settings",
                                },
                                {
                                    path: "TeeColourWhite",
                                    label: "Back Tee Colour",
                                    type: "color",
                                    tag: "back tee settings",
                                },
                                {
                                    path: "yellowTeeLabel",
                                    label: "Middle Tee Label",
                                    type: "text",
                                    tag: "middle tee settings",
                                },
                                {
                                    path: "TeeColourYellow",
                                    label: "Middle Tee Colour",
                                    type: "color",
                                    tag: "middle tee settings",
                                },

                                {
                                    path: "redTeeLabel",
                                    label: "Front Tee Label",
                                    type: "text",
                                    tag: "front tee settings",
                                },
                                {
                                    path: "TeeColourRed",
                                    label: "Front Tee Colour",
                                    type: "color",
                                    tag: "front tee settings",
                                },
                            ]}
                            action={updateScreenJson}
                        />

                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}
