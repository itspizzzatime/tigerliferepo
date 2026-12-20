"use client";

import React, { useEffect, useState } from "react";
import { getUserPortalRecords, submitUserClaim } from "@/app/actions";
import type { ClaimRecord } from "@/lib/localAuthStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ClaimModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [incidentDate, setIncidentDate] = useState("");
  const [claimType, setClaimType] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const { toast } = useToast();

  const resetForm = () => {
    setIncidentDate("");
    setClaimType("");
    setDescription("");
  };

  useEffect(() => {
    if (!open) return;
    setIncidentDate(localDateString(new Date()));
    setLoading(true);
    getUserPortalRecords()
      .then((result) => {
        if (!result.success) throw new Error(result.error);
        setClaims(result.value.claims);
      })
      .catch((error: unknown) => {
        toast({
          title: "Could not load claim history",
          description: error instanceof Error ? error.message : "Please try again.",
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, [open, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentDate || !claimType || !description) {
      toast({
        title: "Missing information",
        description: "Please complete all required fields.",
        duration: 3000,
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitUserClaim({ incidentDate, claimType, description });
      if (!result.success) throw new Error(result.error);
      setClaims((current) => [result.value, ...current]);
      resetForm();
      toast({
        title: "Claim details saved",
        description:
          "The record is stored in this local demo account; it has not been sent to an insurer.",
      });
    } catch (error) {
      toast({
        title: "Could not save claim details",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>File a Claim</DialogTitle>
          <DialogDescription>
            Record a claim for your account. This local demo does not transmit claims to an insurer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="incidentDate" className="mb-1">Date of incident</Label>
            <Input
              id="incidentDate"
              type="date"
              max={localDateString(new Date())}
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="claimType" className="mb-1">Claim category</Label>
            <select
              id="claimType"
              value={claimType}
              onChange={(e) => setClaimType(e.target.value)}
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select a category</option>
              <option>Hospitalization</option>
              <option>Outpatient consultation</option>
              <option>Prescription / pharmacy</option>
              <option>Accident / urgent care</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <Label htmlFor="description" className="mb-1">Description</Label>
            <Textarea
              id="description"
              maxLength={1500}
              placeholder="Briefly describe the expense or incident"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                resetForm();
              }}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || loading}>
              {submitting ? "Saving…" : "Save claim"}
            </Button>
          </div>
        </form>

        <section className="space-y-3 border-t pt-4">
          <h3 className="text-sm font-semibold">Saved claim records</h3>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading saved records…</p>
          ) : claims.length === 0 ? (
            <p className="rounded-md border border-dashed px-4 py-5 text-center text-sm text-muted-foreground">
              No claims have been saved.
            </p>
          ) : (
            <ul className="divide-y rounded-md border">
              {claims.map((claim) => (
                <li key={claim.id} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{claim.claimType}</p>
                    <p className="text-muted-foreground">Incident date · {claim.incidentDate}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{claim.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </DialogContent>
    </Dialog>
  );
}
