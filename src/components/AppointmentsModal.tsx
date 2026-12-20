"use client";

import { useEffect, useState } from "react";
import {
  getUserPortalRecords,
  submitAppointmentRequest,
} from "@/app/actions";
import type { AppointmentRecord } from "@/lib/localAuthStore";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface AppointmentsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AppointmentsModal({
  open,
  onOpenChange,
}: AppointmentsModalProps) {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("09:00");
  const [service, setService] = useState("Coverage review");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const result = await getUserPortalRecords();
      if (!result.success) throw new Error(result.error);
      setAppointments(result.value.appointments);
    } catch (error) {
      toast({
        title: "Could not load appointment history",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setPreferredDate(localDateString(tomorrow));
      void loadAppointments();
    }
  }, [open]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await submitAppointmentRequest({
        preferredDate,
        preferredTime,
        service,
        notes,
      });
      if (!result.success) throw new Error(result.error);
      setAppointments((current) => [result.value, ...current]);
      setNotes("");
      toast({
        title: "Appointment request saved",
        description:
          "This request is stored in your local demo account; no provider has been notified to confirm it.",
      });
    } catch (error) {
      toast({
        title: "Could not save appointment request",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Appointment requests</DialogTitle>
          <DialogDescription>
            Record a preferred time for a coverage review, claims guidance, or a general enquiry.
            This demo does not connect to a provider calendar.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-md border p-4">
          <h3 className="text-sm font-semibold">New request</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="appointment-topic">Topic</Label>
              <select
                id="appointment-topic"
                value={service}
                onChange={(event) => setService(event.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option>Coverage review</option>
                <option>Claims guidance</option>
                <option>General enquiry</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="appointment-date">Preferred date</Label>
              <Input
                id="appointment-date"
                type="date"
                min={localDateString(new Date())}
                value={preferredDate}
                onChange={(event) => setPreferredDate(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="appointment-time">Preferred time</Label>
              <Input
                id="appointment-time"
                type="time"
                value={preferredTime}
                onChange={(event) => setPreferredTime(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="appointment-notes">Notes (optional)</Label>
            <Textarea
              id="appointment-notes"
              maxLength={500}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add a short note for your own records"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save request"}
            </Button>
          </div>
        </form>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Request history</h3>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading saved requests…</p>
          ) : appointments.length === 0 ? (
            <p className="rounded-md border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              No appointment requests have been saved.
            </p>
          ) : (
            <ul className="divide-y rounded-md border">
              {appointments.map((appointment) => (
                <li key={appointment.id} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{appointment.service}</p>
                    <p className="text-muted-foreground">
                      {appointment.preferredDate} · {appointment.preferredTime}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{appointment.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </DialogContent>
    </Dialog>
  );
}
