"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Heart, Stethoscope, Ambulance } from "lucide-react";

interface InsuranceInfoStepProps {
  onNext: () => void;
}

export default function InsuranceInfoStep({ onNext }: InsuranceInfoStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-2">Welcome to Tiger Insurance</h3>
        <p className="text-muted-foreground">
          Learn about our comprehensive student coverage before starting your application
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-6">
            <Shield className="w-10 h-10 text-primary mb-3" />
            <h4 className="font-semibold mb-2">Comprehensive Protection</h4>
            <p className="text-sm text-muted-foreground">
              Coverage up to ₱450,000 annually for outpatient, pharmacy, and inpatient hospitalization care
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Heart className="w-10 h-10 text-primary mb-3" />
            <h4 className="font-semibold mb-2">Flexible Plan Tiers</h4>
            <p className="text-sm text-muted-foreground">
              Choose Basic, Standard, or Plus plans with 1 Semester or Annual terms and optional riders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Stethoscope className="w-10 h-10 text-primary mb-3" />
            <h4 className="font-semibold mb-2">Coordination of Benefits</h4>
            <p className="text-sm text-muted-foreground">
              Premium discounts when paired with active PhilHealth Konsulta or parent HMO coverage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Ambulance className="w-10 h-10 text-primary mb-3" />
            <h4 className="font-semibold mb-2">Campus &amp; Activity Ready</h4>
            <p className="text-sm text-muted-foreground">
              Tailored protection across clinical duty, laboratory, OJT placements, and varsity sports
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-muted p-6 rounded-md">
        <h4 className="font-semibold mb-3">What You&apos;ll Need:</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• College/faculty, year level, age, and sex</li>
          <li>• Biometrics, medical history, and lifestyle details</li>
          <li>• Academic placement, sports, hobby riders, and plan tier selections</li>
          <li>• RA 10173 automated scoring consent (and parent/guardian consent if under 18)</li>
        </ul>
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={onNext} size="lg" data-testid="button-next">
          Begin Application
        </Button>
      </div>
    </div>
  );
}
