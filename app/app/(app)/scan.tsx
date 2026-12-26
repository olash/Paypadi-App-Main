import { Scanner } from "@/components/scanner";
import { requestQr, userQr } from "@/lib/qr";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

export default function ScanModal() {
  const { r, u } = useLocalSearchParams<{ r?: string; u?: string }>();

  return (
    <Scanner
      onClose={() => router.back()}
      initialData={r ? requestQr(r) : u ? userQr(u) : undefined}
    />
  );
}
