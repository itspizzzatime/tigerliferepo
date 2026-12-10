"use client";

import { useEffect, useState } from "react";
import { getUserProfileByEmail } from "@/app/actions";

export function useUserProfile(userEmail: string | null | undefined) {
  const [userProfile, setUserProfile] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;
    getUserProfileByEmail(userEmail)
      .then((profile) => {
        if (mounted) {
          setUserProfile(profile);
        }
      })
      .catch(() => {
        if (mounted) setUserProfile(null);
      });
    return () => {
      mounted = false;
    };
  }, [userEmail]);

  const displayName =
    userProfile?.email ||
    userEmail ||
    (userProfile?.collegeFaculty ? `${userProfile.collegeFaculty} Student` : "Student");

  return { userProfile, displayName };
}
