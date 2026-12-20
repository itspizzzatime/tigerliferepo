"use client";

import { useEffect, useState } from "react";
import type { ApplicationData } from "@/components/ApplicationModal";
import { updateUserProfile } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface ProfileSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ApplicationData | null;
  onSaved: () => Promise<void>;
}

interface EditableProfile {
  age: string;
  sex: "Female" | "Male" | "";
  heightCm: string;
  weightKg: string;
  selectedPlanTier: string;
  policyTerm: string;
}

function profileFields(profile: ApplicationData | null): EditableProfile {
  return {
    age: profile?.age ?? "",
    sex: profile?.sex ?? "",
    heightCm: profile?.heightCm ?? "",
    weightKg: profile?.weightKg ?? "",
    selectedPlanTier: profile?.selectedPlanTier ?? "",
    policyTerm: profile?.policyTerm ?? "",
  };
}

export default function ProfileSettingsDialog({
  open,
  onOpenChange,
  profile,
  onSaved,
}: ProfileSettingsDialogProps) {
  const [fields, setFields] = useState<EditableProfile>(() => profileFields(profile));
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) setFields(profileFields(profile));
  }, [open, profile]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await updateUserProfile(fields);
      if (!result.success) throw new Error(result.error);
      await onSaved();
      toast({
        title: "Estimate details updated",
        description: "Your saved profile and premium estimate have been refreshed.",
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Could not update profile",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Profile settings</DialogTitle>
          <DialogDescription>
            Update the demographic and coverage inputs used in your premium estimate.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-age">Age</Label>
              <Input
                id="profile-age"
                type="number"
                min="16"
                max="25"
                step="1"
                required
                value={fields.age}
                onChange={(event) => setFields({ ...fields, age: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-sex">Sex</Label>
              <select
                id="profile-sex"
                required
                value={fields.sex}
                onChange={(event) =>
                  setFields({
                    ...fields,
                    sex: event.target.value as EditableProfile["sex"],
                  })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-height">Height (cm)</Label>
              <Input
                id="profile-height"
                type="number"
                min="50"
                max="250"
                step="0.1"
                required
                value={fields.heightCm}
                onChange={(event) => setFields({ ...fields, heightCm: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-weight">Weight (kg)</Label>
              <Input
                id="profile-weight"
                type="number"
                min="20"
                max="400"
                step="0.1"
                required
                value={fields.weightKg}
                onChange={(event) => setFields({ ...fields, weightKg: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-plan">Plan tier</Label>
              <select
                id="profile-plan"
                required
                value={fields.selectedPlanTier}
                onChange={(event) =>
                  setFields({ ...fields, selectedPlanTier: event.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select</option>
                <option value="Basic">Basic · 70% actuarial value</option>
                <option value="Standard">Standard · 80% actuarial value</option>
                <option value="Plus">Plus · 85% actuarial value</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-term">Estimate term</Label>
              <select
                id="profile-term"
                required
                value={fields.policyTerm}
                onChange={(event) =>
                  setFields({ ...fields, policyTerm: event.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select</option>
                <option value="1 Semester">1 Semester</option>
                <option value="Annual">Annual</option>
              </select>
            </div>
          </div>

          <p className="border-l-2 border-amber-500 pl-3 text-xs leading-5 text-muted-foreground">
            These edits update your estimate only. To change your health declarations, contact the
            administrator; this local demo does not support corrected underwriting submissions.
          </p>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Close
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
