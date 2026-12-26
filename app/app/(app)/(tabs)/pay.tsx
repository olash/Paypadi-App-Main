import { Scanner } from "@/components/scanner";
import { requestQr, userQr } from "@/lib/qr";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

export default function PayTab() {
  const { r, u } = useLocalSearchParams<{ r?: string; u?: string }>();

  return <Scanner initialData={r ? requestQr(r) : u ? userQr(u) : undefined} />;
}
