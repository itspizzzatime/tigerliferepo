"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/auth/AuthLayout";
import { LockKeyhole } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <div className="space-y-5 text-center">
        <LockKeyhole className="mx-auto h-10 w-10 text-primary" />
        <div>
          <h2 className="text-2xl font-bold">Local account recovery</h2>
          <p className="mt-2 text-balance text-muted-foreground">
            This local account system does not send email. Contact the site
            administrator to reset your password.
          </p>
        </div>
        <Button asChild className="w-full" variant="outline">
          <Link href="/login">Return to login</Link>
        </Button>
      </div>
    </AuthLayout>
  );
}
