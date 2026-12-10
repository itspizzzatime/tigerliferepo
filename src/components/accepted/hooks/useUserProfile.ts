"use client";

import { useEffect, useState } from "react";
import { getUserProfileByEmail } from "@/app/actions";

export function useUserProfile(userEmail: string | null | undefined) {
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(userEmail));

  useEffect(() => {
    if (!userEmail) {
      setUserProfile(null);
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);
    getUserProfileByEmail(userEmail)
      .then((profile) => {
        if (mounted) {
          setUserProfile(profile);
        }
      })
      .catch((error) => {
        console.error("Could not load the user's application:", error);
        if (mounted) setUserProfile(null);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [userEmail]);

  const displayName =
    userProfile?.email ||
    userEmail ||
    (userProfile?.collegeFaculty ? `${userProfile.collegeFaculty} Student` : "Student");

  return { userProfile, displayName, isLoading };
}
