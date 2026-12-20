"use client";

import { useCallback, useEffect, useState } from "react";
import { getUserProfileByEmail } from "@/app/actions";

export function useUserProfile(userEmail: string | null | undefined) {
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(userEmail));

  const refreshProfile = useCallback(async () => {
    if (!userEmail) {
      setUserProfile(null);
      return null;
    }
    const profile = await getUserProfileByEmail(userEmail);
    setUserProfile(profile);
    return profile;
  }, [userEmail]);

  useEffect(() => {
    if (!userEmail) {
      setUserProfile(null);
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);
    refreshProfile()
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
  }, [refreshProfile, userEmail]);

  const displayName =
    userProfile?.email ||
    userEmail ||
    (userProfile?.collegeFaculty ? `${userProfile.collegeFaculty} Student` : "Student");

  return { userProfile, displayName, isLoading, refreshProfile };
}
