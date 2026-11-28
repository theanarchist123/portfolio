"use client";
import { useEffect, useState } from "react";
import { motionOn, onMotion } from "@/lib/fx";

export function useMotion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(motionOn());
    return onMotion(setOn);
  }, []);
  return on;
}
