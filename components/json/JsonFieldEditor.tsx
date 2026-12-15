"use client";

import {useRef, useState, useEffect} from "react";
import InputField from "@/components/forms/InputField";
import SelectField from "@/components/forms/SelectField";
import {useDirtyState, usePreviewState} from "@/stores/user-store";
import {useForm} from "react-hook-form";
import {Loader2} from "lucide-react";
import {FONT_OPTIONS, EFont} from "@/data/font";
import {ColorPickerWrapper} from "@/components/ColorPicker";

function getValue(obj: any, path: string) {
    return path.split(".").reduce((acc, key) => {
        const match = key.match(/(\w+)\[(\d+)\]/);
        if (match) {
            const [, arrKey, index] = match;
            return acc?.[arrKey]?.[Number(index)];
        }
        return acc?.[key];
    }, obj);
}

function setValue(obj: any, path: string, value: any) {
    const keys = path.split(".");
    const newObj = structuredClone(obj);
    let current = newObj;

    keys.forEach((key, idx) => {
        const match = key.match(/(\w+)\[(\d+)\]/);

        if (match) {
            const [, arrKey, index] = match;
            if (idx === keys.length - 1) {
                current[arrKey][Number(index)] = value;
            } else {
                current = current[arrKey][Number(index)];
            }
        } else {
            if (idx === keys.length - 1) {
                current[key] = value;
            } else {
                if (current[key] == null) {
                    current[key] = {};
                }
                current = current[key];
            }
        }
    });

    return newObj;
}

export function JsonFieldEditor({
                                    json,
                                    paths,
                                    action,
                                }: {
    json: any;
    paths: {
        path: string;
        label: string;
        type: "text" | "color" | "bool" | "number" | "font";
        tag: string;
        placeholder?: any;
        options?: { label: string; value: string }[];
        dependencies?: { path: string; value: boolean } [];
    }[];
    action: (formData: FormData) => void;
}) {
    const [localJson, setLocalJson] = useState(json);
    const hiddenInputRef = useRef<HTMLInputElement>(null);
    const {setDirty} = useDirtyState();
    const {setDraftJson} = usePreviewState();
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm({
        defaultValues: {
            ...localJson,
            font: String(localJson.font ?? EFont.Anton), // <-- correct place
        },
    });

    /* -------------------------------------------------------
       Track whether user is actively editing (ref so it's
       always current inside effects/closures without stale
       captures)
    ------------------------------------------------------- */
    const isEditingRef = useRef(false);

    /* -------------------------------------------------------
       Sync when server sends new JSON — but ONLY when the
       user is not mid-edit. This prevents the saved response
       from jumping/resetting the inputs while they type.
    ------------------------------------------------------- */
    useEffect(() => {
        if (isEditingRef.current) return;
        setLocalJson(json);
        setDraftJson(json);
        if (hiddenInputRef.current) {
            hiddenInputRef.current.value = JSON.stringify(json);
        }
    }, [json, setDraftJson]);

    /* -------------------------------------------------------
       Debounced auto-save
    ------------------------------------------------------- */
    const saveTimer = useRef<NodeJS.Timeout | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const editingTimer = useRef<NodeJS.Timeout | null>(null);

    function scheduleEditingStop(updatedJson: any) {
        if (editingTimer.current) clearTimeout(editingTimer.current);

        editingTimer.current = setTimeout(() => {
            isEditingRef.current = false;
            setIsEditing(false);
            autoSave(updatedJson);
        }, 1000);
    }

    const autoSave = async (updatedJson: any) => {
        setIsSaving(true);

        const formData = new FormData();
        formData.append("json", JSON.stringify(updatedJson));

        await action(formData);

        setIsSaving(false);
        setDirty(true);
    };


    /* -------------------------------------------------------
       Handle field change
    ------------------------------------------------------- */
    function handleChange(path: string, value: any) {
        isEditingRef.current = true;
        setIsEditing(true);

        const updated = setValue(localJson, path, value);
        setLocalJson(updated);
        setDraftJson(updated);

        if (hiddenInputRef.current) {
            hiddenInputRef.current.value = JSON.stringify(updated);
        }

        scheduleEditingStop(updated);
    }


    /* -------------------------------------------------------
       Auto-create missing paths on render
    ------------------------------------------------------- */
    function ensurePath(field: any) {
        const currentValue = getValue(localJson, field.path);
        if (currentValue !== undefined) return currentValue;

        let defaultValue;

        if (field.placeholder) {
            defaultValue = field.placeholder;
        } else {
            switch (field.type) {
                case "text":
                    defaultValue = "";
                    break;
                case "bool":
                    defaultValue = false;
                    break;
                case "color":
                    defaultValue = {r: 1, g: 1, b: 1, a: 1};
                    break;
                case "number":
                    defaultValue = field.options?.[0]?.value ?? 0;
                    break;
                case "font":
                    defaultValue = EFont.SFProDisplay; // numeric 7
                    break;
                default:
                    defaultValue = null;
            }
        }

        const updated = setValue(localJson, field.path, defaultValue);
        setLocalJson(updated);

        if (hiddenInputRef.current) {
            hiddenInputRef.current.value = JSON.stringify(updated);
        }

        autoSave(updated);

        return defaultValue;
    }

    /* -------------------------------------------------------
       Group fields by tag
    ------------------------------------------------------- */
    const groups = paths.reduce((acc: any, field) => {
        if (!acc[field.tag]) acc[field.tag] = [];
        acc[field.tag].push(field);
        return acc;
    }, {});

    const getIsDependent = (dependencies: { path: string; value: boolean }[]) => {
        if (!dependencies || dependencies.length === 0) return "";
        const isBlocked = dependencies.some(dep => {
            const current = getValue(localJson, dep.path);
            return current !== dep.value;
        });


        return isBlocked ? "pointer-events-none opacity-50 hidden" : "";
    };
    /* -------------------------------------------------------
       Render
    ------------------------------------------------------- */
    return (
        <div className={`space-y-6`}>
            {/*{isSaving && (
                <div className="absolute top-0 right-0 flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                </div>
            )}*/}

            {Object.entries(groups).map(([tag, fields]) => (
                <div key={tag} className="space-y-4 border rounded-lg p-4">
                    <h3 className="text-lg font-semibold capitalize">{tag}</h3>
                    <div className="grid gap-6">
                        {(fields as any[]).map((field: any) => (
                            <div key={field.path} className={getIsDependent(field.dependencies)}>
                                {(() => {
                                    const currentValue = ensurePath(field);

                                    if (field.type === "bool") {
                                        return (
                                            <div className="flex items-center gap-3">
                                                <label className="font-medium">{field.label}</label>
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(currentValue)}
                                                    onChange={(e) => handleChange(field.path, e.target.checked)}
                                                    className="h-5 w-5 accent-primary"
                                                />
                                            </div>
                                        );
                                    }

                                    if (field.type === "color") {

                                        let rgba = currentValue || {r: 0, g: 0, b: 0, a: 1};

                                        if (
                                            rgba.r === 1 &&
                                            rgba.g === 1 &&
                                            rgba.b === 1 &&
                                            rgba.a === 1
                                        ) {
                                            rgba = json.UIColor;
                                        }

                                        const toHex = (c: any) => {
                                            if (!c || c.r == null || c.g == null || c.b == null) {
                                                return "#000000"; // fallback
                                            }

                                            return `#${c.r.toString(16).padStart(2, "0")}${c.g
                                                .toString(16)
                                                .padStart(2, "0")}${c.b.toString(16).padStart(2, "0")}`;
                                        };


                                        const hexToRgba = (hex: string, alpha: number) => {
                                            const r = parseInt(hex.slice(1, 3), 16);
                                            const g = parseInt(hex.slice(3, 5), 16);
                                            const b = parseInt(hex.slice(5, 7), 16);
                                            return {r, g, b, a: alpha};
                                        };

                                        const hex = toHex(rgba);

                                        return (
                                            <div className="flex flex-col gap-2">
                                                <label className="font-medium">{field.label}</label>

                                                <ColorPickerWrapper
                                                    defaultColor={hex}
                                                    defaultAlpha={rgba.a}
                                                    recentColors={[
                                                        toHex(localJson.TopNoticeBoardColour),
                                                        toHex(localJson.MiddleNoticeBoardColour),
                                                        toHex(localJson.BottomNoticeBoardColour),
                                                        toHex(localJson.UIColor),
                                                    ]}
                                                    onChange={({hex, alpha}) => {
                                                        const updatedRgba = hexToRgba(hex, alpha);
                                                        handleChange(field.path, updatedRgba);
                                                    }}

                                                />
                                            </div>
                                        );
                                    }


                                    if (field.type === "number") {
                                        return (
                                            <SelectField
                                                name={field.path}
                                                label={field.label}
                                                placeholder={field.placeholder}
                                                options={field.options || []}
                                                control={form.control}
                                                error={null}
                                                required={false}
                                            />
                                        );
                                    }

                                    if (field.type === "font") {
                                        return (
                                            <SelectField
                                                name={field.path}
                                                label={field.label}
                                                placeholder="Select font"
                                                options={FONT_OPTIONS}
                                                control={form.control}
                                                error={null}
                                                required={false}
                                                defaultValue={String(currentValue)}
                                                onChange={(val) => handleChange(field.path, Number(val))}
                                            />
                                        );
                                    }

                                    return (
                                        <InputField
                                            name={field.path}
                                            label={field.label}
                                            placeholder={field.placeholder}
                                            value={currentValue}
                                            register={() => ({
                                                onChange: (e: any) => handleChange(field.path, e.target.value),
                                            })}
                                            error={null}
                                        />
                                    );
                                })()}
                            </div>
                        ))}
                    </div>

                </div>
            ))}

            <input
                ref={hiddenInputRef}
                type="hidden"
                name="json"
                defaultValue={JSON.stringify(localJson)}
            />
        </div>
    );
}