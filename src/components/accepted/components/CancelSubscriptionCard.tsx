import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface CancelSubscriptionCardProps {
  onCancelClick: () => void;
}

export default function CancelSubscriptionCard({
  onCancelClick,
}: CancelSubscriptionCardProps) {
  return (
    <Card className="mt-8 border-[#e2ded5] shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Delete account</CardTitle>
        <CardDescription>
          Permanently remove this local account and its saved application, claim, and appointment records.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" className="text-destructive hover:text-destructive" onClick={onCancelClick}>
          Delete account data
        </Button>
      </CardContent>
    </Card>
  );
}
