import { ActionButton } from "@/components/action-button";
import { QrCard } from "@/components/qr-card";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { formatPhone } from "@/lib/format";
import { userQr } from "@/lib/qr";
import { useProfile } from "@/lib/queries";
import * as Sharing from "expo-sharing";
import { Share2Icon } from "lucide-react-native";
import * as React from "react";
import type { View } from "react-native";
import { captureRef } from "react-native-view-shot";

export default function MyQr() {
  // The bytecode reads profile fields without a null check: this screen is only reachable
  // once the profile has loaded.
  const profile = useProfile().data!;
  const cardRef = React.useRef<View>(null);

  async function share() {
    const uri = await captureRef(cardRef, { format: "png", quality: 1, result: "tmpfile" });
    await Sharing.shareAsync(uri, { mimeType: "image/png" });
  }

  return (
    <Screen
      title="My QR code"
      subtitle="Friends can scan this in Paypadi to send you money."
      footer={
        <ActionButton
          label="Share QR"
          variant="secondary"
          icon={<Icon as={Share2Icon} size={18} />}
          onPress={share}
        />
      }
    >
      <QrCard
        ref={cardRef}
        value={userQr(profile.id)}
        title={profile.full_name}
        lines={[formatPhone(profile.phone)]}
      />
    </Screen>
  );
}
